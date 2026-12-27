import test from "node:test";
import assert from "node:assert/strict";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readContent } from "./content/load.mjs";
import {
  projectSchema,
  profileSchema,
  skillSchema,
  demoSchema,
  siteSchema,
} from "./content/schema.mjs";
const json = (file) => JSON.parse(readFileSync(file, "utf8"));
test("current authoring files pass validation in both modes", () => {
  readContent(false);
  readContent(true);
});
test("hero endings are optional, nonblank and preserved in publication order", () => {
  const { titleEndings, ...site } = json("src/content/site.json");
  assert.deepEqual(siteSchema.parse(site).titleEndings, []);
  assert.throws(() => siteSchema.parse({ ...site, titleEndings: [" "] }));
  assert.deepEqual(readContent(true).site.titleEndings, titleEndings ?? []);
});
test("reusable examples match the content schemas", () => {
  profileSchema.parse(json("examples/profile.json"));
  projectSchema.parse(json("examples/project.json"));
  json("examples/skills.json").forEach((s) => skillSchema.parse(s));
  json("examples/demos.json").forEach((d) => demoSchema.parse(d));
});
test("invalid URLs, undeclared credentials and external webhook targets fail validation", () => {
  assert.throws(() =>
    profileSchema.parse({
      publication: "sample",
      github: "javascript:alert(1)",
    }),
  );
  const demo = {
    name: "Test",
    kind: "webhook",
    publication: "sample",
    prompt: "Test",
  };
  assert.throws(() =>
    demoSchema.parse({ ...demo, endpoint: "https://example.org/api/test" }),
  );
  assert.throws(() => demoSchema.parse({ ...demo, apiKey: "invalid" }));
});
test("publishing filters records before serialization and renders technical Markdown", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "portfolio-content-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  cpSync("src/content", dir, { recursive: true });
  const put = (file, obj) =>
    writeFileSync(join(dir, file), JSON.stringify(obj));
  const config = json(join(dir, "config.json"));
  put("config.json", { ...config, publishingMode: "auto" });
  put("profile.json", {
    publication: "placeholder",
    biography: "unpublished biography",
  });
  put("demos.json", [
    { kind: "document", name: "hidden document", publication: "sample" },
  ]);
  put("skills.json", [
    {
      name: "Approved technology",
      publication: "published",
      relatedProjects: ["fixture"],
    },
  ]);
  put("projects/fixture.json", {
    title: "Approved case",
    publication: "published",
  });
  writeFileSync(
    join(dir, "projects/fixture.md"),
    readFileSync("examples/project.md", "utf8") +
      "\n<script>alert(1)</script>\n\n[unsafe](javascript:alert)\n",
  );
  const draft = readContent(false, dir),
    live = readContent(true, dir);
  assert.ok(draft.demos.some((d) => d.name === "hidden document"));
  assert.equal(live.profile, null);
  assert.equal(live.demos.length, 0);
  assert.equal(live.site.contentLabel, "");
  const p = live.projects.find((p) => p.slug === "fixture");
  assert.match(p.html, /<table>/);
  assert.match(p.html, /<pre>/);
  assert.doesNotMatch(p.html, /<script|href="javascript:/i);
  assert.ok(live.skills.some((s) => s.name === "Approved technology"));
  assert.doesNotMatch(
    JSON.stringify(live),
    /unpublished biography|hidden document/,
  );
  put("skills.json", [
    {
      name: "Broken reference",
      publication: "sample",
      relatedProjects: ["no-such-project"],
    },
  ]);
  assert.throws(() => readContent(true, dir), /Unknown related project/);
});

test("contact delivery is opt-in, checks origin and uses the configured recipient", async () => {
  const { onRequestPost } = await import("./functions/api/contact.js");
  const env = { CONTACT_FROM:"from@example.org", CONTACT_TO:"owner@example.org", RESEND_API_KEY:"test" };
  function request(origin = "https://portfolio.example") {
    const body = JSON.stringify({Name:"Test",email:"visitor@example.org",message:"Hello",to:"ignored@example.org"});
    return new Request("https://portfolio.example/api/contact", {
      method:"POST", body, headers:{origin,"Content-Type":"application/json","Content-Length":String(body.length)}
    });
  }
  const mock = async (_, options) => {
    assert.deepEqual(JSON.parse(options.body).to,[env.CONTACT_TO]);
    return Response.json({id:"mock"});
  };
  assert.equal((await onRequestPost({env,request:request()},mock)).status,503);
  env.CONTACT_ENABLED = "true";
  assert.equal((await onRequestPost({env,request:request("https://other.example")},mock)).status,403);
  assert.equal((await onRequestPost({env,request:request()},mock)).status,200);
  assert.equal((await onRequestPost({env,request:request()},async()=>Response.error())).status,502);
});

test("booking requires opt-in, filters slots, rejects conflicts and checks confirmation", async () => {
  const {onRequestPost}=await import("./functions/api/booking.js");
  const env={N8N_BOOKING_PATH:"/webhook/portfolio",N8N_BOOKING_SECRET:"test"};
  const origin="https://portfolio.example";
  const run=(obj,send)=>{
    const body=JSON.stringify({timeZone:"Asia/Manila",...obj});
    const request=new Request(origin+"/api/booking",{method:"POST",body,headers:{
      origin,"Content-Length":String(body.length),"Content-Type":"application/json"
    }});
    return onRequestPost({request,env},send);
  };
  const start=new Date(Date.now()+86400000).toISOString();
  const list={action:"availability"};
  const mock=async(url,options)=>{
    assert.equal(url,origin+env.N8N_BOOKING_PATH);
    assert.equal(options.headers["X-Booking-Key"],"test");
    return Response.json({slots:[start,start,"2020-01-01T10:00:00Z"],private:"hidden"});
  };
  assert.equal((await run(list,mock)).status,503);
  env.BOOKING_ENABLED="true";
  assert.deepEqual(await (await run(list,mock)).json(),{slots:[start]});
  const booking={action:"book",meetingPlatform:"Zoom",interest:"Keep my apps in sync",industry:"",website:"",tools:"",tasks:["Copying data"],budget:"",timeline:"",company:"Example Studio",workflow:"I copy requests from Gmail into Sheets.",name:"Test",email:"test@example.org",topic:"",estimate:"",start,requestId:crypto.randomUUID()};
  assert.equal((await run({...booking,website:"javascript:alert(1)"},mock)).status,400);
  assert.equal((await run({...booking,meetingPlatform:"Other"},mock)).status,400);
  for (const meetingPlatform of ["Zoom","Google Meet"]) {
    const result=await run({...booking,meetingPlatform},async(_,init)=>{
      const payload=JSON.parse(init.body);
      assert.equal(payload.meetingPlatform,meetingPlatform);
      assert.equal(payload.company,booking.company);
      assert.equal(payload.workflow,booking.workflow);
      assert.equal("source" in payload,false);
      return Response.json({confirmed:true});
    });
    assert.equal(result.status,200);
  }
  assert.equal((await run({...booking,interest:""},mock)).status,400);
  assert.equal((await run({...booking,email:"invalid"},mock)).status,400);
  assert.equal((await run(booking,mock)).status,502);
  assert.equal((await run(booking,async()=>new Response(null,{status:409}))).status,409);
  assert.deepEqual(await (await run(booking,async()=>Response.json({confirmed:true}))).json(),{confirmed:true});
  assert.equal((await run(booking,async()=>new Response(null,{status:302,headers:{location:"/"}}))).status,502);
  env.N8N_BOOKING_PATH="//external.example";
  assert.equal((await run(list,mock)).status,503);
  env.N8N_BOOKING_URL="https://n8n.example/webhook/portfolio";
  const direct=await run(list,async(url,options)=>{
    assert.equal(url,env.N8N_BOOKING_URL);
    assert.equal(options.headers["X-Booking-Key"],"test");
    assert.equal(options.redirect,"manual");
    return Response.json({slots:[start]});
  });
  assert.deepEqual(await direct.json(),{slots:[start]});
  for (const url of ["http://n8n.example/webhook/portfolio","https://n8n.example/webhook-test/portfolio",
    "https://user:pass@n8n.example/webhook/portfolio","n8n.example"]) {
    env.N8N_BOOKING_URL=url;
    assert.equal((await run(list,mock)).status,503);
  }
});

test("inquiry walkthroughs include distinct outcomes and a required engineering note", () => {
  const inquiry = readContent(true).demos.find(d => d.name === "Customer inquiries");
  assert.equal(inquiry.scenarios.length, 4);
  assert.equal(new Set(inquiry.scenarios.map(s => s.steps.at(-1)[1])).size, 4);
  const scenario = inquiry.scenarios[0];
  assert.throws(() => demoSchema.parse({...inquiry, scenarios: [{...scenario, note: ""}]}));
});
