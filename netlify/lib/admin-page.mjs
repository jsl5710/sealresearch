/* The admin page's markup, sent only after sign-in by netlify/functions/admin.mjs. Its code is public/admin-app/admin.js. */
export default `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>SEAL site admin</title>
<link rel="icon" type="image/png" href="/seal-logo.png">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400..700&family=Newsreader:opsz,wght@6..72,400..500&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#0c1124);--ink:light-dark(#121a3a,#eef1fb);--soft:light-dark(#4d5470,#aab3d0);--line:light-dark(#cfd5e4,#333d63);--panel:light-dark(#e9f1f7,#18203f);--field:light-dark(#fff,#0c1124);--blue:light-dark(#1f3fa8,#a9bcff);--btn:light-dark(#152272,#a9bcff);--onbtn:light-dark(#fff,#0c1124);--bad:light-dark(#a1330f,#ffb08f);--stage:light-dark(#c9d9e6,#060918);--navy:#152272;--peach:#f3b58e}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html,body{height:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Hanken Grotesk",system-ui,sans-serif;display:grid;grid-template-rows:auto minmax(0,1fr)}
h1,h2,h3,p,ul,ol,dl,dd{margin:0;padding:0}
button,input,select,textarea{font:inherit;color:inherit}
button{cursor:pointer}
[hidden]{display:none!important}
:focus-visible{outline:2px solid var(--blue);outline-offset:2px}
h2{font:500 28px/1.1 Newsreader,Georgia,serif;letter-spacing:-.01em}
h3{font-size:17px;font-weight:650;line-height:1.3}
.dim{color:var(--soft)}.small{font-size:14px}

header{background:var(--navy);color:#fff;padding:10px max(16px,env(safe-area-inset-left));display:flex;flex-wrap:wrap;align-items:center;gap:6px 26px}
header h1{font:500 23px/1.1 Newsreader,Georgia,serif}
header nav{display:flex;gap:4px}
header nav button{min-height:44px;padding:0 14px;background:none;border:0;border-bottom:3px solid transparent;color:#dbe3ff}
header nav [aria-selected=true]{color:#fff;border-color:var(--peach);font-weight:600}
header p{margin-left:auto;font-size:14.5px;color:#fff}
header :focus-visible{outline-color:#fff}

#work{display:grid;grid-template-columns:minmax(350px,430px) minmax(0,1fr);height:100%}
.side{overflow-y:auto;border-right:1px solid var(--line);padding:22px 20px 0;display:flex;flex-direction:column;gap:18px}
.side>section{display:flex;flex-direction:column;gap:18px;flex:1}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.b{min-height:44px;padding:8px 18px;border-radius:999px;border:1px solid var(--btn);background:var(--btn);color:var(--onbtn);font-weight:600}
.b.q{background:none;color:var(--ink);border-color:var(--line);font-weight:500}
.b.q:hover{border-color:var(--ink)}
.b:disabled{opacity:.45;cursor:default}
.link{background:none;border:0;padding:10px 0;color:var(--blue);text-decoration:underline;text-underline-offset:3px;text-align:left}
.list{list-style:none}
.list button{width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--line);padding:14px 0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;align-items:start}
.list li:last-child button{border-bottom:1px solid var(--line)}
.list button:hover strong{text-decoration:underline;text-underline-offset:3px}
.list strong{font-weight:600}.list span{color:var(--soft);font-size:14.5px;overflow-wrap:anywhere}
.tag{font-size:14px!important;padding:1px 11px;border-radius:99px;border:1px solid var(--line);color:var(--ink)!important;white-space:nowrap}
.tag.pub{background:var(--btn);border-color:var(--btn);color:var(--onbtn)!important}
label,.lab{display:block;font-weight:600;font-size:15px;margin-bottom:5px}
input[type=text],select,textarea{width:100%;min-height:44px;padding:9px 12px;border:1px solid var(--line);border-radius:9px;background:var(--field)}
textarea{min-height:260px;resize:vertical;line-height:1.55}
.tools{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}
.tools button{min-height:44px;padding:0 13px;border-radius:9px;border:1px solid var(--line);background:none}
.tools button:hover{background:var(--panel)}
.pick{display:grid;grid-template-columns:1fr 1fr;gap:8px;border:0;padding:0;margin:0}
.pick legend{font-weight:600;font-size:15px;padding:0 0 5px}
.pick label{margin:0;font-weight:500;border:1px solid var(--line);border-radius:11px;padding:11px 13px;cursor:pointer;display:grid;grid-template-columns:auto 1fr;gap:0 9px;align-items:start}
.pick label small{grid-column:2;font-size:14px;color:var(--soft);font-weight:400;line-height:1.35}
.pick label:has(:checked){border-color:var(--btn);box-shadow:inset 0 0 0 1px var(--btn);background:var(--panel)}
.pick.three{grid-template-columns:repeat(3,1fr)}
input[type=radio],input[type=checkbox]{accent-color:var(--blue);width:18px;height:18px;margin:3px 0 0}
.tick{display:flex;gap:10px;align-items:start;font-weight:500;min-height:32px;margin:0}
.ask{padding:14px 16px;border-radius:12px;background:var(--panel);display:grid;gap:10px}
.row{display:flex;flex-wrap:wrap;gap:8px}
.foot{position:sticky;bottom:0;margin:auto -20px 0;padding:12px 20px;background:var(--bg);border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.foot p{flex:1 1 100%;font-size:14.5px;color:var(--soft)}
.err{color:var(--bad);font-size:14.5px}

.looks{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px}
.looks button{border:1px solid var(--line);border-radius:12px;background:none;padding:6px 6px 9px;text-align:left;font-size:14px;line-height:1.25}
.looks [aria-pressed=true]{border-color:var(--btn);box-shadow:inset 0 0 0 1px var(--btn);font-weight:600}
.looks i{display:block;height:46px;border-radius:8px;margin-bottom:7px}
.colors{display:grid;grid-template-columns:1fr 1fr;gap:12px 14px}
.colors div{display:grid;grid-template-columns:48px minmax(0,1fr);gap:0 9px;align-items:center}
.colors label{grid-column:1/3;font-weight:500;margin-bottom:3px}
input[type=color]{width:48px;height:44px;padding:3px;border:1px solid var(--line);border-radius:9px;background:var(--field);cursor:pointer}
.range{display:grid;grid-template-columns:minmax(0,1fr) 3.4em;gap:0 12px;align-items:center}
.range label{grid-column:1/3;margin:0}.range output{text-align:right;font-variant-numeric:tabular-nums}
input[type=range]{width:100%;height:44px;accent-color:var(--blue)}
.reads{list-style:none;display:grid}
.reads li{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid var(--line);font-size:15px}
.reads b{font-weight:600;white-space:nowrap}.reads .no b{color:var(--bad)}
.past{list-style:none}
.past li{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:12px;align-items:center;padding:9px 0;border-top:1px solid var(--line);font-size:15px}
.past i{height:34px;border-radius:7px}
details>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600}

.stage{background:var(--stage);display:grid;grid-template-rows:auto minmax(0,1fr);height:100%}
.bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;padding:10px 16px;background:var(--panel);border-bottom:1px solid var(--line)}
.bar>div{display:flex;align-items:center;gap:8px;font-size:15px}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--field)}
.seg button{min-height:44px;padding:0 14px;border:0;background:none}
.seg [aria-pressed=true]{background:var(--btn);color:var(--onbtn);font-weight:600}
.bar select{width:auto;max-width:220px}
#hold{position:relative;overflow:hidden;margin:14px 14px 0}
#hold iframe{position:absolute;top:0;border:0;background:#fff;transform-origin:0 0;border-radius:12px 12px 0 0}
#turn{display:none}

#plan{overflow-y:auto;height:100%}
#plan>div{max-width:1120px;margin:auto;padding:34px max(16px,4vw) 60px;display:grid;gap:46px}
#plan h2{font-size:clamp(28px,3.4vw,38px);margin-bottom:14px;max-width:24em}
#plan p{max-width:66ch}#plan p+p{margin-top:10px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:28px 48px}

@media(max-width:959px){
 #work{grid-template-columns:minmax(0,1fr)}#turn{display:inline-flex;margin-left:auto}header p{order:9;flex-basis:100%;margin:0}
 .side{border:0}#work .stage{display:none}#work.see .stage{display:grid}#work.see .side{display:none}
}
@media(max-width:700px){.two{grid-template-columns:minmax(0,1fr)}header nav button{padding:0 9px}}
@media(max-width:400px){.colors{grid-template-columns:1fr}}
.how{list-style:none;display:grid;gap:16px;max-width:66ch;margin-top:12px}.how b{display:block}
#lapse{position:fixed;inset:auto 16px 16px;z-index:5;margin:auto;max-width:640px;display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:space-between;padding:14px 18px;border-radius:14px;background:var(--btn);color:var(--onbtn);box-shadow:0 18px 50px -18px #000}
#lapse .b{background:var(--onbtn);color:var(--btn);text-decoration:none}
</style></head><body>
<header>
 <h1>SEAL site admin</h1>
 <nav role="tablist" aria-label="Admin">
  <button role="tab" id="tab-pages" aria-controls="work" aria-selected="true">Pages</button>
  <button role="tab" id="tab-look" aria-controls="work" aria-selected="false">Look</button>
  <button role="tab" id="tab-plan" aria-controls="plan" aria-selected="false">How it works</button>
 </nav>
 <div class="seg" id="turn" style="color:#121a3a;background:#fff"><button id="see-edit" aria-pressed="true">Edit</button><button id="see-site" aria-pressed="false">See the site</button></div>
 <p id="state" role="status">Opening your pages…</p>
</header>

<div id="work">
 <div class="side" id="side">
  <section id="pages">
   <div id="all">
    <div class="top"><h2>Pages you've made</h2><button class="b" id="new">New page</button></div>
    <p class="dim small" style="margin:8px 0 16px">Write a page here and choose who sees it. The site's own pages, like People and News, aren't edited here yet.</p>
    <ul class="list" id="list"></ul>
    <p id="undo" class="ask" hidden style="margin-top:16px"></p>
   </div>
   <form id="edit" hidden style="display:flex;flex-direction:column;gap:18px;flex:1">
    <button type="button" class="link" id="back">All pages</button>
    <div><label for="f-title">Title</label><input type="text" id="f-title" maxlength="120" autocomplete="off"></div>
    <div><label for="f-slug">Address</label><input type="text" id="f-slug" maxlength="60" autocomplete="off" spellcheck="false" aria-describedby="slug-note"><p class="small dim" id="slug-note"></p></div>
    <fieldset class="pick"><legend>Who can see it</legend>
     <label><input type="radio" name="who" id="w-me" value="me">Only you<small>Missing for everyone else</small></label>
     <label><input type="radio" name="who" id="w-all" value="all">Everyone<small>On the public site</small></label>
    </fieldset>
    <div class="ask" id="sure" hidden role="alertdialog" aria-labelledby="sure-t"><p id="sure-t"></p><div class="row"><button type="button" class="b" id="sure-y">Make it public</button><button type="button" class="b q" id="sure-n">Keep it private</button></div></div>
    <div><label for="f-sum">Opening line</label><input type="text" id="f-sum" maxlength="240" autocomplete="off"></div>
    <div><label for="f-body">Page text</label>
     <div class="tools" role="group" aria-label="Formatting"><button type="button" data-t="h">Heading</button><button type="button" data-t="b"><b>Bold</b></button><button type="button" data-t="l">List</button><button type="button" data-t="a">Link</button></div>
     <textarea id="f-body" spellcheck="true"></textarea></div>
    <fieldset class="pick"><legend>Page style</legend>
     <label><input type="radio" name="style" id="s-color" value="color">Sunrise<small>Color opening, like Home</small></label>
     <label><input type="radio" name="style" id="s-plain" value="plain">Reading<small>White page, like News</small></label>
    </fieldset>
    <label class="tick"><input type="checkbox" id="f-menu">Show it in the site's More menu</label>
    <button type="button" class="link" id="del">Delete this page</button>
    <div class="foot"><p id="edit-note"></p><button type="button" class="b" id="pub">Publish changes</button><button type="button" class="b q" id="toss">Undo changes</button></div>
   </form>
  </section>

  <section id="look" hidden>
   <div><h2>Look of the site</h2><p class="dim small" style="margin-top:8px">Try anything. Visitors keep the published look until you publish a new one.</p></div>
   <div><h3 id="side-t" style="margin-bottom:8px">Colors</h3><span class="seg" role="group" aria-labelledby="side-t"><button type="button" id="m-day" aria-pressed="true">Day</button><button type="button" id="m-night" aria-pressed="false">Night</button></span>
    <p class="dim small" style="margin-top:8px">These are the SEAL palette's colors. Visitors get day or night by their own clock, or by their choice in the site's color settings.</p></div>
   <div><p class="lab" id="ready-t">Start from a set</p><div class="looks" id="ready" role="group" aria-labelledby="ready-t"></div></div>
   <div class="colors" id="colors"></div>
   <div><h3 style="margin-bottom:4px">Easy to read?</h3><ul class="reads" id="reads"></ul><button type="button" class="b q" id="fix" hidden style="margin-top:8px">Fix the faint colors</button></div>
   <div class="range"><label for="l-text">Text size</label><input type="range" id="l-text" min="90" max="130" step="5"><output id="o-text" for="l-text"></output></div>
   <div class="range"><label for="l-heads">Title size</label><input type="range" id="l-heads" min="85" max="120" step="5"><output id="o-heads" for="l-heads"></output></div>
   <div><label for="l-title">Title font</label><select id="l-title"></select></div>
   <div><label for="l-body">Text font</label><select id="l-body"></select></div>
   <fieldset class="pick three"><legend>Corners</legend>
    <label><input type="radio" name="corners" id="c-square" value="square">Square</label><label><input type="radio" name="corners" id="c-soft" value="soft">Soft</label><label><input type="radio" name="corners" id="c-round" value="round">Round</label></fieldset>
   <label class="tick"><input type="checkbox" id="l-motion">Gentle movement, like the drifting sky and the seal's breathing</label>
   <div><h3>Earlier looks</h3><ul class="past" id="past" style="margin-top:8px"></ul></div>
   <div class="foot"><p id="look-note"></p><button type="button" class="b" id="wear">Publish this look</button><button type="button" class="b q" id="unlook">Undo changes</button></div>
  </section>
 </div>

 <div class="stage">
  <div class="bar">
   <div><span id="as">Seen as</span><span class="seg" role="group" aria-labelledby="as"><button id="as-you" aria-pressed="true">You</button><button id="as-visitor" aria-pressed="false">A visitor</button></span></div>
   <div><span class="seg" role="group" aria-label="Screen"><button id="on-wide" aria-pressed="true">Computer</button><button id="on-phone" aria-pressed="false">Phone</button></span></div>
   <div><label for="go" style="margin:0;font-weight:400">Page</label><select id="go"></select></div>
  </div>
  <div id="hold"><p id="late" hidden style="padding:30px 20px;text-align:center">The copy of your site didn't load. Reload this page to try again.</p><iframe id="site" title="Your site with these changes"></iframe></div>
 </div>
</div>

<div id="plan" hidden><div>
 <section><h2>Who can see what</h2>
  <ul class="how"><li><b>Only you</b>A private page stays in Netlify's storage. To everyone else its address says "There is no page here", and it's never in the site's public code.</li><li><b>Everyone</b>A public page shows at its address, and in the More menu if you tick that. When you make it private again, it's gone from the site at once.</li><li><b>Drafts</b>Changes to a public page, or to the look, stay with you until you press Publish.</li></ul>
 </section>
 <section class="two">
  <div><h2>Opening a private page</h2><p>Open it from this admin page, or bookmark its own address: sealresearchlab.com/admin/p/ followed by the page's address. It asks you to sign in, then shows the page.</p></div>
  <div><h2>Your sign-in</h2><p>You sign in with the Netlify account that runs the site. Netlify ends a sign-in after an hour, so this page may ask you again while you work. Your words stay here while you do.</p></div>
 </section>
 <section class="two">
  <div><h2>Colors</h2><p>You're setting the SEAL palette, the one visitors see first. Flatirons, Columbine and High contrast stay as they are, for visitors who choose them. Fonts, sizes, corners and movement apply to every palette.</p></div>
  <div><h2>Keeping it safe</h2><p>Anyone who can open your Netlify account can open your private pages. Two-step sign-in on that account is the best protection, and adding someone to your Netlify team would let them reach the storage too.</p></div>
 </section>
</div></div>

<div id="lapse" hidden role="alert"><p>Your sign-in ended. Your words are still here.</p><a class="b" id="again" href="/admin/again" target="_blank" rel="noopener">Sign in again</a></div>

<script type="module" src="/admin-app/admin.js"></script>
</body></html>
`;
