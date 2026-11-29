# Avatarprofile und News aktivieren

Die Änderung ist für das bestehende Supabase-Projekt `jvyasnkmkzxuocadtqaj` vorbereitet. Die Story-App verwendet ein anderes Projekt; ihre Daten und Zugänge bleiben erhalten.

1. Die vier SQL-Dateien in `supabase/migrations` in aufsteigender Reihenfolge im Director-Projekt ausführen (oder über den verknüpften Supabase CLI-Migrationsworkflow anwenden).
2. Beide Edge Functions mit den bestehenden Projekt-Secrets bereitstellen:

   ```sh
   supabase functions deploy director-avatar-profiles --project-ref jvyasnkmkzxuocadtqaj --no-verify-jwt
   supabase functions deploy director-news --project-ref jvyasnkmkzxuocadtqaj --no-verify-jwt
   ```

   Beide Funktionen prüfen die vorhandenen Kundentokens bzw. Adminrechte über `generate-director-prompt`. Browser dürfen Tabellen nicht direkt lesen oder schreiben.
3. Mit Kunden- und Adminzugang prüfen: drei Profile anlegen, viertes ablehnen, Profil bearbeiten, zweites Gerät laden, aktive Bubble auswählen, Basisstil und Persönlichkeit im Masterprompt kontrollieren; mehrere News veröffentlichen, ausblenden, bearbeiten und bei parallelem Bearbeiten Konfliktmeldung prüfen.
4. Erst danach die Änderung nach `main` übernehmen, damit GitHub Pages die vollständige Oberfläche aktiviert.

Validierung: `node --test tests/*.test.mjs` (29 erfolgreiche Tests) und JavaScript-Syntaxprüfung. Kein angemeldeter Live-Test und keine visuelle Browserprüfung durchgeführt.
