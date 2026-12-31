# Update sitemap domain

Change only these two lines after approval:

## Exact changes

`public/sitemap.xml`, line 4:
```diff
-    <loc>https://chromatic-daily.lovable.app/</loc>
+    <loc>https://chromaticdaily.com/</loc>
```

`public/robots.txt`, line 16:
```diff
-Sitemap: https://chromatic-daily.lovable.app/sitemap.xml
+Sitemap: https://chromaticdaily.com/sitemap.xml
```

## Scope and verification

Preserve every other line in both files. Do not modify app code, components, styles, or other app files. Verify the sitemap remains valid XML and the final diff contains only the two URL replacements. Report the exact changed lines. Do not publish automatically.
