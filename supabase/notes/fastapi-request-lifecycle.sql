-- Note: What happens before your FastAPI function runs
-- Run this in the Supabase SQL editor AFTER the cover image is live at
-- https://www.knightdeveloper.com/note-images/fastapi-request-lifecycle.webp
--
-- Publishes the note and turns on the Notes section of the site.
-- Safe to run twice: if the note already exists, it is left as it is.

begin;

insert into public.posts (
  title, slug, excerpt, content, cover_image_url, tags, tldr,
  status, reading_minutes, published_at
) values (
  'What happens before your FastAPI function runs',
  'fastapi-request-lifecycle',
  'Every request goes through five layers before it reaches your code. Here is the order, and a small app that proves it.',
  $note$<p>A FastAPI endpoint looks like one small function. You write it, you add a type or two, and it works. But by the time your first line runs, the request has already been through five other layers, and any of them could have sent it back.</p>
<p>Knowing the order of those layers is what makes a strange 422, or a log line that never shows up, easy to explain. So here is the whole trip, and a small app that proves it.</p>
<h2>The whole trip</h2>
<ol>
<li><strong>Uvicorn</strong> receives the raw bytes and turns them into something Python can read.</li>
<li><strong>Middleware</strong> gets the request, before anyone knows which endpoint it is for.</li>
<li><strong>The router</strong> matches the path and method to one of your endpoints.</li>
<li><strong>Dependencies</strong> run: the current user, a database session, whatever you put in <code>Depends()</code>.</li>
<li><strong>Pydantic</strong> checks the request body against your model.</li>
<li><strong>Your function</strong> finally runs.</li>
<li><strong>Pydantic</strong> checks what you returned.</li>
<li><strong>Middleware</strong> gets a second turn, this time with the response.</li>
<li><strong>Uvicorn</strong> turns the response back into bytes and sends it.</li>
</ol>
<p>In, through the layers, and back out. Now let's go through them properly.</p>
<h2>Uvicorn speaks HTTP so your app doesn't have to</h2>
<p>What arrives over the network is only bytes. Uvicorn reads them, works out the method, path and headers, and calls your app in a standard format called ASGI. FastAPI never touches the network itself. That is why you start your app with a server, and why you can swap Uvicorn for another ASGI server without changing your code.</p>
<h2>Middleware runs before the route is known</h2>
<p>It is easy to imagine the route being matched first and middleware running after. It is the other way round. Middleware wraps the whole app, router included.</p>
<p>This has two useful results. Your middleware sees every request, even one for a URL that doesn't exist, so it is the right place for request logs and timing. And on the way in it can't ask "which endpoint is this?", because nobody has decided yet.</p>
<p>If you have more than one, the last one you add is the outermost. It sees the request first and the response last.</p>
<h2>The router picks your endpoint</h2>
<p>This part comes from Starlette, the toolkit FastAPI is built on. It compares the path and method with your endpoints. If no path matches, the answer is a 404. If the path exists but the method is wrong, it is a 405. Either way the request turns around here, and your endpoint and its dependencies never run.</p>
<h2>Dependencies first, then the body check</h2>
<p>FastAPI reads the body, runs everything in <code>Depends()</code>, and then has Pydantic check the body against your model.</p>
<p>The order matters. If your login check is a dependency and it raises a 401, the caller gets the 401 even if their body was also wrong. It also means a request with a bad body has already run your dependencies by the time it is rejected. If one of them does something slow, you pay for it on bad requests too.</p>
<p>If the body doesn't fit the model, the caller gets a 422 that says which field was wrong and why. Your function never sees it.</p>
<h2>Your function, then one more check</h2>
<p>Now your code runs, with a real user and a body you can trust.</p>
<p>What you return is checked as well, if you set a <code>response_model</code> or a return type. Extra fields are dropped, so an internal value doesn't leak out by accident. If a required field is missing, the caller gets a 500 and not a 422, because this time the mistake is yours, not theirs.</p>
<p>One exception: if you return a <code>Response</code> object yourself, such as <code>JSONResponse</code>, FastAPI sends it as it is and skips this check.</p>
<h2>See it for yourself</h2>
<p>This app prints a line at every layer we can reach.</p>
<pre><code>from fastapi import Depends, FastAPI
from pydantic import BaseModel, field_validator

app = FastAPI()


class OrderIn(BaseModel):
    item: str
    qty: int

    @field_validator("qty")
    @classmethod
    def check(cls, value):
        print("3. pydantic checks the input")
        return value


class OrderOut(BaseModel):
    item: str
    total: int

    @field_validator("total")
    @classmethod
    def check(cls, value):
        print("5. pydantic checks the output")
        return value


@app.middleware("http")
async def trace(request, call_next):
    print("1. middleware, going in. route =", request.scope.get("route"))
    response = await call_next(request)
    print("6. middleware, coming out. status =", response.status_code)
    return response


def get_user():
    print("2. dependency")
    return "harsh"


@app.post("/orders", response_model=OrderOut)
async def create_order(order: OrderIn, user: str = Depends(get_user)):
    print("4. my function")
    return {"item": order.item, "total": order.qty * 10, "our_cost": 4}</code></pre>
<p>Send it a good order, <code>{"item": "pen", "qty": 3}</code>, and it prints:</p>
<pre><code>1. middleware, going in. route = None
2. dependency
3. pydantic checks the input
4. my function
5. pydantic checks the output
6. middleware, coming out. status = 200</code></pre>
<p>Look at line 1: the route is <code>None</code>, because the router hasn't run yet. The caller gets <code>{"item":"pen","total":30}</code>. The <code>our_cost</code> field is gone.</p>
<p>Now send <code>"three"</code> as the quantity:</p>
<pre><code>1. middleware, going in. route = None
2. dependency
6. middleware, coming out. status = 422</code></pre>
<p>The dependency ran and my function didn't. Pydantic turned it away before my own check on <code>qty</code> could print, because "three" isn't a number.</p>
<p>And a URL that doesn't exist:</p>
<pre><code>1. middleware, going in. route = None
6. middleware, coming out. status = 404</code></pre>
<p>Only the middleware noticed.</p>
<h2>What to do with this</h2>
<p>When a request goes wrong, the status code usually tells you how far it got:</p>
<ul>
<li><strong>404 or 405:</strong> it stopped at the router. Check the path, the method and the router prefix.</li>
<li><strong>401 or 403:</strong> usually a dependency. Check your auth.</li>
<li><strong>422:</strong> the input didn't match. Read the error, it names the field.</li>
<li><strong>500:</strong> it probably reached your code. Check your function, and whether what it returns fits the response model.</li>
</ul>
<p>These are the usual meanings, since your own code can return any of these too. But they tell you where to look first.</p>
<p>It also tells you where new code belongs. If it is for every request, use middleware. If it is for some endpoints, use a dependency. If it is about the shape of the data, put it in the model. What's left is your function, and it should be short.</p>
<p><em>I ran this on FastAPI 0.169 with Pydantic 2.13.</em></p>$note$,
  'https://www.knightdeveloper.com/note-images/fastapi-request-lifecycle.webp',
  array['FastAPI', 'Python', 'Backend']::text[],
  array['Middleware runs before the route is matched, so it sees every request, even a 404.', 'Dependencies run before the request body is checked, so a 401 comes before a 422.', 'What you return is checked too. If it does not fit, the caller gets a 500.']::text[],
  'published',
  5,
  now()
)
on conflict (slug) do nothing;

-- The section is called "blog" in the database and "Notes" on the site.
update public.site_sections set enabled = true where key = 'blog';

commit;

-- Check: should show the note as published, and Notes as on.
select p.title, p.status, p.published_at, s.enabled as notes_on
from public.posts p, public.site_sections s
where p.slug = 'fastapi-request-lifecycle' and s.key = 'blog';
