# AI-Assisted Development Disclosure

FrostGuard AI was developed with assistance from OpenAI Codex (ChatGPT) during the hackathon. AI assistance was used to draft and revise React/JSX components and styles, connect the frontend to the existing REST/WebSocket data contract, troubleshoot implementation and test failures, and prepare project documentation and this presentation guide.

The project team supplied the product requirements, Kafka topic configuration, operator-provided local environment settings, and review direction. The backend correlator remains responsible for event validation, ordering, duplicate handling and incident classification. The dashboard does not use a generative AI model at runtime and does not independently infer theft, thermal excursions or incident classifications.

AI-generated changes were checked with the available production build, ESLint and existing backend tests. A point-in-time local REST/Kafka/WebSocket check passed; the target presentation environment and browser interactions still need operator verification. No credentials are intentionally included in this disclosure or in the safe `.env.example` templates. Local `.env` files are excluded by `.gitignore`.
