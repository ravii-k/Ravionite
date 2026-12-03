# Thought Studio release

The owner migration requires the existing `public.thoughts` table from
`supabase-admin.sql`. Back up the intended Supabase project and record the
number of draft and published rows before applying it. Verify both counts
afterward. The legacy setup SQL seeds thoughts and recreates the old policies.
Leave it out of this release on an existing site.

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

## Release order

1. Verify the steps below in staging with the owner and a second approved admin.
2. Deploy the updated `public-site-gateway` Edge Function. Before the migration,
   it still serves Notes through the existing published-only query.
3. Apply the migration and provision the owner binding. The old Studio loses
   direct table writes at this point. Verify that the private schema stays out
   of Supabase's exposed schemas and that the API schema cache contains the
   published view and both public RPCs.
4. Release the website. Check that only the owner can read drafts or write
   thoughts, that the public feed shows only published notes, and that other
   approved admins retain access to requests and the inbox.

In Netlify PR previews, follow the link from Notes to `/thought-review`.
Fictional notes and edits stay in that browser. The preview has no access to
the live gateway or vault, and the review route returns 404 on production.
