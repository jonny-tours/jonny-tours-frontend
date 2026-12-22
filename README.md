# Jonny Tours - Frontend

Frontend application for Jonny Tours.

## Technologies
- React
- Vite
- JavaScript
- CSS

## Modules
- Public Website
- Admin Dashboard

## Custom tour request API

The Build Your Own Tour page reads destinations from `GET /api/public/destinations` and submits the completed request to `POST /api/public/custom-tour-requests` using `VITE_API_URL`. The destination endpoint should return published destinations only. The request endpoint must validate and persist the submitted request before returning a successful HTTP status; the frontend only opens WhatsApp after that success. This repository contains only the frontend, so the backend persistence endpoint must be implemented/configured separately. Without `VITE_API_URL`, submissions are rejected rather than being presented as saved.

The POST JSON body contains `destinationIds`, `destinationNames`, `durationDays`, `travelers`, `preferredStartDate`, `fullName`, `email`, `phone`, and `additionalRequirements`.

The WhatsApp recipient is read from Website Settings (`settings.whatsapp`), or from `VITE_BUSINESS_WHATSAPP` if no settings number is present. No recipient number is embedded in the frontend.
