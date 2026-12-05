// Decision DP (owner, 5 Dec 2026, DP-A): GitHub Pages deploys failed three times (4 Dec 2026: the upload was not found
// yet; 5 Dec 2026, twice: "Deployment failed, try again later"), so the deploy tries once more by itself, on the same
// upload, and fails only if that fails too. A new
// run of the whole workflow is not the retry: it would upload a second "github-pages" package, which deploy-pages refuses.
// This holds the deploy job's shape; whether GitHub accepts the second deployment is "to prove" (row DP), with row DR's
// fresh run by hand as the fallback.
import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";

const workflow = readFileSync(new URL("../.github/workflows/site.yml", import.meta.url), "utf8").replace(/\r\n/g, "\n");
// The deploy job's steps, each as its lines, in order.
function deploySteps() {
  const job = workflow.slice(workflow.indexOf("\n  deploy:\n"));
  const steps = job.slice(job.indexOf("\n    steps:\n") + "\n    steps:\n".length);
  return steps.split(/\n(?=      - )/).map((s) => s.trim()).filter(Boolean);
}

test("DP-1: the deploy uploads once, deploys, and if that fails waits a minute and deploys the same upload once more", () => {
  const steps = deploySteps();
  const at = (re) => steps.findIndex((s) => re.test(s));
  const upload = at(/uses: actions\/upload-pages-artifact@/);
  const first = at(/id: deployment\n/);
  const wait = at(/run: sleep 60$/m);
  const second = at(/id: deployment_retry\n/);
  expect(steps.filter((s) => /upload-pages-artifact@/.test(s)), "one upload").toHaveLength(1);
  expect(steps.filter((s) => /uses: actions\/deploy-pages@/.test(s)), "two deploy steps").toHaveLength(2);
  expect([upload, first, wait, second].every((i) => i >= 0), "upload, deploy, wait and retry all present").toBe(true);
  expect(upload < first && first < wait && wait < second, "in that order").toBe(true);
  // The first try may fail without failing the job; the wait and the second try run only when it did; the second try
  // fails the job if it fails too.
  expect(steps[first]).toMatch(/uses: actions\/deploy-pages@v4/);
  expect(steps[first]).toMatch(/continue-on-error: true/);
  expect(steps[wait]).toMatch(/if: steps\.deployment\.outcome == 'failure'/);
  expect(steps[second]).toMatch(/uses: actions\/deploy-pages@v4/);
  expect(steps[second]).toMatch(/if: steps\.deployment\.outcome == 'failure'/);
  expect(steps[second]).not.toMatch(/continue-on-error/);
  // Both tries deploy the one upload: neither names another package.
  expect(steps[first]).not.toMatch(/artifact_name/);
  expect(steps[second]).not.toMatch(/artifact_name/);
  // The environment's address: the second try's when it ran (a failed first try may have set one already), else the
  // first try's.
  expect(workflow).toMatch(/url: \$\{\{ steps\.deployment_retry\.outputs\.page_url \|\| steps\.deployment\.outputs\.page_url \}\}/);
});
