/**
 * Our Electron builds, which can be a bit over 100M in size, are over the artifact size
 * limit of this GitLab instance. This uploads them to a GCS bucket (which can be
 * accessed via https://storage.csenneff.dev) so we can retrieve them.
 * 
 * Written for node (rather than using gcloud CLI) since we can't pass the files to another
 * job without using artifacts.
 */

const { Storage } = require('@google-cloud/storage');
const storage = new Storage();
const bucketName = process.env.ARTIFACT_BUCKET;
const filePath = process.argv[2];
const destFileName = process.argv[3];

async function upload() {
  if (!filePath) {
    process.exit(1);
  }

  console.log(`Uploading artifact "${filePath}"`);

  try {
    await storage.bucket(bucketName).upload(filePath, {
      destination: destFileName,
      predefinedAcl: 'publicRead',
    });
    console.log(`Done: artifact live at https://storage.csenneff.dev/${destFileName}`);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

upload();