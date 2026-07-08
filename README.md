# Cisco Support Agent

Aplicacion web en Next.js para soporte de redes Cisco. El usuario describe un problema y el agente entrega diagnostico, pasos recomendados, comandos IOS y validaciones. Incluye autenticacion con Supabase por correo, historial de consultas, biblioteca de comandos y perfil.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Auth y Postgres
- Proveedor de IA via API server-side

## Variables de entorno

Copia `.env.example` a `.env.local` y completa:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
AI_API_KEY=
```

La variable `AI_API_KEY` se usa solo en el servidor. No se expone al navegador.

## Supabase

1. Crea un proyecto en Supabase.
2. Copia `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. En Supabase SQL Editor, ejecuta `supabase/schema.sql`.
4. En Authentication > Providers, activa Email.
5. En Authentication > URL Configuration agrega:
   - Site URL: `http://localhost:3000`
   - Redirect URL: `http://localhost:3000/dashboard`

## Desarrollo

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`.

## Rutas

- `/login`
- `/register`
- `/dashboard`
- `/historial`
- `/historial/[id]`
- `/comandos`
- `/perfil`
- `/favoritos`

## Nota

Si no configuras Supabase o la llave de IA, la app funciona en modo demo con historial local y respuestas base para poder presentar y probar la experiencia.

