# Vue 3 + TypeScript + Vite

This template should help get you started developing with Vue 3 and TypeScript in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about the recommended Project Setup and IDE Support in the [Vue Docs TypeScript Guide](https://vuejs.org/guide/typescript/overview.html#project-setup).

change

## Backend dependency overrides

The backend overrides `@prisma/config` dependencies `deepmerge-ts` and
`effect` to address security advisories while retaining Prisma 6. The
`deepmerge-ts` override crosses a major version, so validate Prisma generation,
configuration and migrations when changing these packages. Remove the
overrides when Prisma provides compatible patched dependencies.
