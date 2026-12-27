import { NextResponse } from "next/server";

const CLOUDFLARE_DAILY_NEURON_LIMIT = 10000;

interface QuotaRequestBody {
  provider?: string;
  accountId?: string;
  apiKey?: string;
}

interface CfAdaptiveGroup {
  count?: number;
  sum?: {
    totalNeurons?: number;
  };
}

interface CfGraphQLResponse {
  data?: {
    viewer?: {
      accounts?: Array<{
        aiInferenceAdaptiveGroups?: CfAdaptiveGroup[];
      }>;
    };
  };
  errors?: Array<{
    message?: string;
    extensions?: {
      code?: string;
    };
  }>;
}

function getUtcDayBounds() {
  const now = new Date();
  const dateUtc = now.toISOString().slice(0, 10);
  const nextMidnight = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + 1,
      0,
      0,
      0
    )
  );
  return {
    dateUtc,
    resetAtUtc: nextMidnight.toISOString(),
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as QuotaRequestBody;
    const provider = body.provider || "cloudflare";
    const accountId = (body.accountId || "").trim();
    const apiKey = (body.apiKey || "").trim();

    if (provider !== "cloudflare") {
      return NextResponse.json(
        {
          error: {
            message: `Quota lookup is currently supported for cloudflare (received "${provider}").`,
          },
        },
        { status: 400 }
      );
    }

    if (!accountId || !apiKey) {
      const msg = "Cloudflare Account ID and API Token are required to check quota.";
      console.error(`[Workbench /api/quota ERROR] status=400 | message=${msg}`);
      return NextResponse.json({ error: { message: msg } }, { status: 400 });
    }

    const { dateUtc, resetAtUtc } = getUtcDayBounds();
    const query = `
      query ($accountTag: String!) {
        viewer {
          accounts(filter: { accountTag: $accountTag }) {
            aiInferenceAdaptiveGroups(limit: 50, filter: { date: "${dateUtc}" }) {
              count
              sum {
                totalNeurons
              }
            }
          }
        }
      }
    `;

    const response = await fetch("https://api.cloudflare.com/client/v4/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query,
        variables: { accountTag: accountId },
      }),
    });

    const syncedAt = new Date().toISOString();

    if (response.status === 401 || response.status === 403) {
      const msg =
        "Token lacks Account Analytics Read permission for live Neuron sync.";
      console.warn(`[Workbench /api/quota WARN] status=${response.status} | ${msg}`);
      return NextResponse.json({
        provider: "cloudflare",
        dailyLimit: CLOUDFLARE_DAILY_NEURON_LIMIT,
        usedNeurons: null,
        remainingNeurons: null,
        cfRequestCount: null,
        dateUtc,
        resetAtUtc,
        syncedAt,
        permissionMissing: true,
        note: msg,
      });
    }

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      const msg = `Cloudflare GraphQL API returned HTTP ${response.status}.`;
      console.error(`[Workbench /api/quota ERROR] ${msg}`, errText);
      return NextResponse.json({ error: { message: msg } }, { status: response.status });
    }

    const gql = (await response.json()) as CfGraphQLResponse;
    if (gql.errors && gql.errors.length > 0) {
      const firstErr = gql.errors[0]?.message || "GraphQL analytics error.";
      const lower = firstErr.toLowerCase();
      if (
        lower.includes("auth") ||
        lower.includes("permission") ||
        lower.includes("not authorized") ||
        lower.includes("access")
      ) {
        console.warn(`[Workbench /api/quota WARN] ${firstErr}`);
        return NextResponse.json({
          provider: "cloudflare",
          dailyLimit: CLOUDFLARE_DAILY_NEURON_LIMIT,
          usedNeurons: null,
          remainingNeurons: null,
          cfRequestCount: null,
          dateUtc,
          resetAtUtc,
          syncedAt,
          permissionMissing: true,
          note: "Add 'Account → Account Analytics → Read' permission to your API token to sync exact remaining Neurons.",
        });
      }

      console.error(`[Workbench /api/quota ERROR] GraphQL:`, gql.errors);
      return NextResponse.json(
        { error: { message: firstErr } },
        { status: 502 }
      );
    }

    const groups = gql.data?.viewer?.accounts?.[0]?.aiInferenceAdaptiveGroups || [];
    let usedNeurons = 0;
    let cfRequestCount = 0;
    for (const g of groups) {
      usedNeurons += Number(g.sum?.totalNeurons || 0);
      cfRequestCount += Number(g.count || 0);
    }

    const roundedUsed = Math.round(usedNeurons);
    const remainingNeurons = Math.max(
      0,
      CLOUDFLARE_DAILY_NEURON_LIMIT - roundedUsed
    );

    return NextResponse.json({
      provider: "cloudflare",
      dailyLimit: CLOUDFLARE_DAILY_NEURON_LIMIT,
      usedNeurons: roundedUsed,
      remainingNeurons,
      cfRequestCount,
      dateUtc,
      resetAtUtc,
      syncedAt,
      permissionMissing: false,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch quota.";
    console.error("[Workbench /api/quota ERROR]", error);
    return NextResponse.json({ error: { message } }, { status: 500 });
  }
}
