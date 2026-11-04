# Testing Rezerva on real phones (Google Developer Device Platform)

Firebase Test Lab is deprecated (shut down on 30 September 2027). Its replacement is Google's
**Developer Device Platform (DDP)**, currently in preview. The **Real device tests** workflow in
GitHub Actions builds the app and runs its test suite (`app/src/androidTest`) on real phones there.
It runs only when you start it, because DDP is billed per device minute.

## Cost (public preview prices)

Physical devices: about **$0.083 per device per minute** (rising to $0.20 in April 2027).
Emulators: $0.017 per device per minute. One run of the suite takes a few minutes per device,
so two phones cost roughly **$1 per run**. New Google Cloud accounts get $300 of free credit.

## One-time setup

1. **Google Cloud project with billing:** create one at console.cloud.google.com
   (for example `rezerva-testing`), and link a billing account.
2. **Enable the APIs** (Cloud Shell, or a computer with the gcloud CLI):

       gcloud config set project PROJECT_ID
       gcloud services enable devicerun.googleapis.com devicestreaming.googleapis.com testing.googleapis.com

3. **A service account for GitHub**, with the roles DDP needs:

       gcloud iam service-accounts create github-device-tests --display-name="GitHub device tests"
       SA=github-device-tests@PROJECT_ID.iam.gserviceaccount.com
       for r in roles/devicerun.admin roles/devicestreaming.admin roles/serviceusage.serviceUsageConsumer roles/iam.roleViewer roles/storage.admin; do
         gcloud projects add-iam-policy-binding PROJECT_ID --member="serviceAccount:$SA" --role="$r"
       done

   (If a role name is rejected, pick the roles named in the DDP quickstart in the console:
   Device Run Admin, Device Streaming Admin, Service Usage Consumer, Roles Viewer, plus Storage
   Admin for the results bucket `PROJECT_ID-devicerun`.)

4. **Connect GitHub to it.** In the repository: Settings > Secrets and variables > Actions.
   - Variable `GCP_PROJECT_ID` = your project id.
   - Then either (recommended, no keys) set up Workload Identity Federation and add variables
     `GCP_WIF_PROVIDER` and `GCP_SERVICE_ACCOUNT`,
   - or create a key (`gcloud iam service-accounts keys create key.json --iam-account=$SA`), add its
     contents as the secret `GCP_SA_KEY`, then delete key.json from your computer.

## Running it

Actions > **Real device tests** > Run workflow.

- First, tick **Only list the available devices** to see the device IDs (nothing is billed).
- Then run with the IDs you want, comma-separated. The default `tokay-36,shiba-34` is a Pixel 9 on
  Android 16 and a Pixel 8 on Android 14. Adding a Samsung model is worthwhile: its browser engine
  and system settings differ the most from Pixels.

The run fails if any test fails on any phone. Logs and results are in the Cloud Storage bucket
`PROJECT_ID-devicerun`, under `automation/sessions/`.

## What it tests on each phone

The same suite as the emulator check: saving and restoring data, unreadable data being protected,
Back in emergency mode, app-icon shortcuts, the bridge (install id, battery, QR codes, blocked
navigation), screen insets, expiry notifications, and every screen in every language without errors.

DDP has no automatic "Robo" crawler like Test Lab had, which is why the every-screen test exists.
Google Play's **pre-launch report** (Play Console > Testing) still crawls the app on real devices
for free whenever you upload a build to a testing track.
