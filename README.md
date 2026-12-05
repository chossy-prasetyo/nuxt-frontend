<p align="center">
  <a href="https://nuxt.com" target="_blank">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://nuxt.com/assets/design-kit/logo-green-white.svg">
      <source media="(prefers-color-scheme: light)" srcset="https://nuxt.com/assets/design-kit/logo-green-black.svg">
      <img src="https://nuxt.com/assets/design-kit/logo-green-black.svg" height="60" alt="Nuxt Logo">
    </picture>
  </a>
</p>

## Description

Frontend application for manage contact. User can register & login, create contacts and add addresses for each contact.

## Tech Stack

Nuxt, Nuxt UI

## Project Setup

```bash
# install dependencies
$ npm install

# setup backend service (can use "expressjs-docker-backend" repository from my github)

# set backend base url at NUXT_PUBLIC_API_BASE in .env

# run project
$ npm run dev

# with custom port
$ npm run dev -- --port 3001
```

## Components Structure

```
app
├── pages
│   ├── register.vue
│   └── login.vue
└── components
    ├── UserMenu.vue
    └── customers
        ├── AddModal.vue
        ├── EditModal.vue
        ├── DeleteModal.vue
        ├── Address.vue
        ├── AddAddressModal.vue
        ├── EditAddressModal.vue
        └── DeleteAddressModal.vue
```