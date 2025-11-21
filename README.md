# [The AI-IADSSCHHM™](https://sdmay26-20.sd.ece.iastate.edu/)

An agricultural autonomous drone project that collects and analyzes images of crop fields to gather insights on crop growth and health.

## [Frontend](Frontend/)
Compiles to desktop platforms (Windows, Mac, Linux) using Electron. Written with React + Vite.

## [Backend](Backend/)
### Database
[@srdank](https://git.ece.iastate.edu/srdank) is working on making the backend and testing it locally/on our server. Once it's in a good place [@apallan](https://git.ece.iastate.edu/apallan) will write the terraform and we'll move it to AWS.
### Authentication - [`cognito.tf`](https://git.ece.iastate.edu/sd/sdmay26-20/-/blob/1ed5408e54f71b73fdfd04e535972f8a04a69412/terraform/cognito.tf)
**[Amazon Cognito](https://aws.amazon.com/cognito/)** is being used for Backend Authentication. We have a user pool called `users` and an App Client called `app_client` that we use to actually register/authenticate users.

You can find more information (and official example code) by following these steps:
1. Sign in to the AWS Console [here](https://console.aws.amazon.com/console/home/)
2. Go to **Amazon Cognito** > **User Pools** > **users** > **App clients** > **App client: app_client**
3. On the Quick setup guide there are instructions and examples (that only include signing in or signing out and not registering but still)

## [Drone](Drone/)
Written in C++ and compiles to native architectures for testing, Raspberry Pi (with libgpio) for use on the drone. 
CI automatically builds Raspberry Pi images that can be flashed to the Pi onboard the drone for control.

## Artifacts
The CI pipelines on this repository produce artifacts whenever code is merged into main. You can download them here:
| Frontend: Windows | Frontend: Linux | Backend: Linux | Backend: Raspberry Pi | Raspberry Pi Pilot Image |
|-------------------|-----------------|----------------|-----------------------|----|
| [Download](https://storage.csenneff.dev/sdartifacts/main/AgDrone-Windows.exe) | [Download](https://storage.csenneff.dev/sdartifacts/main/AgDrone-Linux.AppImage) | [See GitLab artifacts](https://git.ece.iastate.edu/sd/sdmay26-20/-/pipelines?page=1&scope=finished&ref=main) | [See GitLab artifacts](https://git.ece.iastate.edu/sd/sdmay26-20/-/pipelines?page=1&scope=finished&ref=main) | [Download](https://files.csenneff.com/sdartifacts/pilot.img) |
```json:table
{
  "fields": [
    "Artifact",
    "Link"
  ],
  "items": [
    {
      "Artifact": "Frontend: Windows",
      "Link": "<a href=\"https://storage.csenneff.dev/sdartifacts/main/AgDrone-Windows.exe\">LINK</a>"
    },
    {
      "Artifact": "Frontend: Linux",
      "Link": "https://storage.csenneff.dev/sdartifacts/main/AgDrone-Linux.AppImage"
    },
    {
      "Artifact": "Backend: Linux",
      "Link": "https://git.ece.iastate.edu/sd/sdmay26-20/-/pipelines?page=1&scope=finished&ref=main"
    },
    {
      "Artifact": "Backend: Raspberry Pi",
      "Link": "https://git.ece.iastate.edu/sd/sdmay26-20/-/pipelines?page=1&scope=finished&ref=main"
    },
    {
      "Artifact": "Raspberry Pi Pilot Image",
      "Link": "https://files.csenneff.com/sdartifacts/pilot.img"
    }
  ]
}
```

```yaml:table
- Column A: 1
  Column B: 2
- Column A: 3
  Column B: 4
```


## Dev Instructions
Each of the subfolders of this project include a Taskfile which include some helpful targets you can use to run, build, and test each part of the project.

Before you can use it, you'll need to [install Task](https://taskfile.dev/docs/installation).
- Windows: `winget install Task.Task`
- Mac: `brew install go-task/tap/go-task`
- Linux: read their docs :)

Then, to see a list of actions, run `task`, and run any of them with `task <action>`. For example, `task frontend:run` will open the frontend.

> [!TIP]
> The Taskfile works from almost anywhere.
> 
> If you're in the root of the project, you can call any of the three namespaces of the project (`drone`, `frontend`, `backend`) with `task <namespace>:<action>`, for example `task frontend:run`.
> 
> If you're in specific folders of the project, you can run the tasks without the namespace prefix. For example, if you're in the `Frontend` folder, `task run` works.

You'll want these dependencies to run things:
- Frontend: 
  - `Node.JS` ([nvm](https://github.com/nvm-sh/nvm) for Mac/Linux or [nvm-win](https://github.com/coreybutler/nvm-windows) for Windows is recommended)
- Backend: 
  - `.NET`
- Drone:
  - `g++`
  - `make`
  - `cmake`
  - `gtest`

