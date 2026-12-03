# Thought Studio release

Apply the owner migration only after review, using a trusted database operator
and the intended Supabase project. This migration expects the existing
`public.thoughts` table from `supabase-admin.sql`. Preserve a backup and verify
the row count and publication states before and after applying the migration.
Apply the migration once. The legacy SQL contains seed and policy setup for
the old studio and should not be rerun against an existing site.

The migration leaves the owner binding empty. Obtain Ravi's exact Auth user UUID
from the intended project's Authentication users list and verify that the
account is Ravi's existing approved vault login. Provision the binding as a
database operator with the following statement, substituting the verified UUID.

```sql
insert into ravionite_private.thought_owner (user_id)
values ('<verified Auth user UUID>'::uuid)
on conflict (singleton) do update set user_id = excluded.user_id;
```

There is one binding row. Deleting it or deleting the bound Auth user disables
Thought Studio database access. The browser has no binding permissions.
Existing approval still governs the vault and its unrelated features. Thought
authorization uses the separate UUID binding, including for private drafts.
Thought writes go through the authenticated RPC and use revision checks for
edits, publication changes and deletion. Existing rows keep their publication
status and authorship. New rows start as drafts.

Coordinate the database migration and binding with the website release. The
old studio's direct table mutations will be denied once the migration applies,
and the new studio requires the new RPCs. Deploy the updated `public-site-gateway` Edge Function first. It can serve the
existing published-only query until the migration creates the view. Then apply
the migration, provision the binding, and release the website. After migration,
the gateway's service role can read the published projection and has no access
to the underlying thoughts table. Verify that the private schema remains
outside Supabase's exposed schemas and the API schema cache sees the new view
and both public RPCs. Verify owner and non-owner behavior in staging first.
Netlify previews leave their public gateway and vault disconnected from live
data. The PR preview links from Notes to `/thought-review`, which uses
fictional notes stored in each reviewer’s browser. The review surface and its
fixture modules return 404 on production.
