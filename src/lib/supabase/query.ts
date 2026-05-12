import { createSupabaseServerClient, getAdminSupabaseClient, isSchemaCacheError } from "./server";

/**
 * Supabase query-г ажиллуулж, schema cache алдаа гарвал admin client-ээр дахин оролдоно.
 * Query функц нь `async` байх ёстой бөгөөд `await` хийж дуусгах шаардлагатай.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function executeQuery<T>(queryFn: (client: Awaited<ReturnType<typeof createSupabaseServerClient>>) => Promise<{ data: T | null; error: any }>): Promise<{ data: T | null; error: any }> {
  const client = await createSupabaseServerClient();
  const result = await queryFn(client);

  if (result.error && isSchemaCacheError(result.error)) {
    const adminClient = getAdminSupabaseClient();
    if (adminClient) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const retryResult = await queryFn(adminClient as any);
      if (!retryResult.error) {
        return retryResult;
      }
    }
  }

  return result;
}
