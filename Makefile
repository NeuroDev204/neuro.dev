.PHONY: dev dev-api dev-web test

dev:
	$(MAKE) -j2 dev-api dev-web

dev-api:
	mkdir -p api/data/uploads && cp -n web/public/logos/greentech.png api/data/uploads/greentech.png
	cd api && NEURO_API_KEY=dev-key NEURO_HASH_SECRET=dev-secret NEURO_MAIL_MODE=log \
		NEURO_ALLOWED_ORIGIN=http://localhost:3000 \
		NEURO_AUTH_MODE=dev NEURO_ADMIN_ORIGIN=http://localhost:3001 go run ./cmd/neuro-api

dev-web:
	cd web && npm run dev

test:
	cd api && go vet ./... && go test -race ./...
