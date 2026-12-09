> [!IMPORTANT]
> This is a community-maintained template and is not officially supported by the AnythingLLM team. You could encounter issues or even deployment failures in future versions of AnythingLLM. We do our best to keep this template and all community contributions backwards compatible, but we cannot guarantee it.

# How to deploy a private AnythingLLM instance on Floo

[Floo](https://getfloo.com) is a platform agents plug into to ship and run production web apps, with hosting, Postgres, auth, scheduled jobs, and storage managed through its MCP server and API. With a Floo account, you can deploy a private AnythingLLM instance as a Floo app: your agent creates and deploys the app for you, and the instance runs on your own LLM keys, which are stored as app secrets and are not exposed.

The output of this deployment will be:

- 1 Floo app running the official AnythingLLM Docker image
- A public HTTPS URL to access your application
- Persistent Floo storage mounted at `/app/server/storage`

**Requirements**

- A Floo account and a Floo API key (used as the `FLOO_KEY` environment variable)
- An agent or MCP client that can connect to the Floo MCP server, or access to the Floo API
- API keys for whichever LLM and embedding providers you plan to use in AnythingLLM

## How to deploy on Floo

Floo apps are created and managed through the Floo MCP server (`https://api.getfloo.com/mcp`, Streamable HTTP, authenticated with `Authorization: Bearer <FLOO_KEY>`) or the Floo API. See the [Floo MCP guide](https://getfloo.com/docs/guides/mcp) for how to connect your agent.

1. Connect your agent to the Floo MCP server with your `FLOO_KEY`.
2. Ask the agent to create a new Floo app from this repository (`https://github.com/Mintplex-Labs/anything-llm`) using `cloud-deployments/floo/Dockerfile` as the build Dockerfile. That Dockerfile is a thin wrapper over the published `mintplexlabs/anythingllm:latest` image, modeled on the Hugging Face Spaces deployment in `cloud-deployments/huggingface-spaces/`.
3. Attach persistent storage to the app and mount it at `/app/server/storage`. AnythingLLM keeps its database, workspaces, and documents there, and the instance loses data on restart without it.
4. Set the following environment variables on the app before the first deploy. Keep the secrets private: set them as Floo app secrets, not in the repository.

   | Name | Value |
   | ---- | ----- |
   | `SERVER_PORT` | `3001` |
   | `STORAGE_DIR` | `/app/server/storage` |
   | `JWT_SECRET` | A long random string you generate |
   | `SIG_KEY` | A random passphrase of at least 32 characters |
   | `SIG_SALT` | A random salt of at least 32 characters |

   Add your LLM provider keys the same way (for example `LLM_PROVIDER` and `OPEN_AI_KEY`), following `docker/.env.example`.
5. Deploy the app and wait for the build to finish. Floo routes HTTPS traffic to port `3001` and returns the app URL.
6. Open the app URL, complete the onboarding flow, and set a password or enable multi-user mode right away. Until you do, anyone with the URL can access the instance.

## Updating

Redeploy the app from the latest version of this repository to pick up new AnythingLLM releases. Your data is in the attached persistent storage, not in the container, so redeploys do not erase it. Back up the storage volume before major upgrades.

## How to remove the deployment

Delete the app from Floo through the same MCP server or API flow you used to create it, and delete the attached storage volume if you no longer need the data in it.

## Please read this notice before submitting issues about your deployment

**Note:**
Your instance will not be available instantly. The first build and boot can take several minutes.

If you want to check the instance's progress, read the app logs on Floo and look for the AnythingLLM server startup output.

Additionally, your use of this deployment process means you are responsible for any costs of these Floo resources fully.
