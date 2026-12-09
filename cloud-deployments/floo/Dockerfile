# With this Dockerfile on Floo you will get an entire AnythingLLM instance running
# as a Floo app with all features you would normally get from the Docker based
# version of AnythingLLM.
#
# How to use
# - Create a Floo app from this repository (see DEPLOY.md in this folder for the
#   full walkthrough, including the MCP server flow).
# - Point the app's build at this Dockerfile: cloud-deployments/floo/Dockerfile
# - Set the environment variables listed in DEPLOY.md (at minimum SERVER_PORT,
#   STORAGE_DIR, JWT_SECRET, SIG_KEY, and SIG_SALT) as Floo app secrets/env.
# - Attach persistent Floo storage and mount it at /app/server/storage so your
#   workspaces, documents, and settings survive redeploys.
# - Deploy. Your container will build and boot and Floo will route traffic to
#   port 3001. You now have AnythingLLM on Floo.
# Have issues? Check the app logs on Floo for clues.
FROM mintplexlabs/anythingllm:latest

ENV STORAGE_DIR="/app/server/storage"
ENV SERVER_PORT=3001
