const http = require('http');
let submissions = [];

function esc(s){ return String(s||'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

const server = http.createServer((req, res) => {
  const url = req.url;

  if (req.method === 'GET' && url === '/') {
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
    res.end(`<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>My Survey</title>
<style>
*{box-sizing:border-box} body{margin:0;font-family:Arial,sans-serif;background:linear-gradient(135deg,#6a11cb,#2575fc);min-height:100vh;display:flex;justify-content:center;padding:20px}
.card{background:#fff;width:100%;max-width:520px;border-radius:16px;padding:24px;box-shadow:0 10px 30px rgba(0,0,0,.2)}
h1{text-align:center;color:#333;margin:0 0 6px} p.sub{text-align:center;color:#777;margin:0 0 20px}
label{display:block;margin:14px 0 6px;font-weight:bold;color:#333}
input,select,textarea{width:100%;padding:12px;border:1px solid #ddd;border-radius:10px;font-size:16px}
button{width:100%;margin-top:20px;padding:14px;background:#2575fc;color:#fff;border:0;border-radius:10px;font-size:17px;font-weight:bold}
.radio{display:flex;gap:8px;flex-wrap:wrap} .radio label{font-weight:normal;background:#f1f1f1;padding:9px 12px;border-radius:20px;margin:0}
</style></head><body>
<div class="card">
<h1>My Survey</h1><p class="sub">Abeg fill this small survey, e no go take time</p>
<form method="POST" action="/submit">
<label>Your Name *</label><input name="name" required placeholder="Enter your name">
<label>Your WhatsApp Number</label><input name="phone" placeholder="080...">
<label>Age Range</label><select name="age"><option>Under 18</option><option>18 - 25</option><option>26 - 35</option><option>36 - 50</option><option>Above 50</option></select>
<label>Favorite Music Type</label><select name="music"><option>Gospel</option><option>Igbo Live Band</option><option>Afrobeats</option><option>Fuji</option><option>Highlife</option><option>Other</option></select>
<label>Rate Us</label><div class="radio">
<label><input type="radio" name="rating" value="1" required> 1 Star</label>
<label><input type="radio" name="rating" value="2"> 2 Star</label>
<label><input type="radio" name="rating" value="3"> 3 Star</label>
<label><input type="radio" name="rating" value="4"> 4 Star</label>
<label><input type="radio" name="rating" value="5"> 5 Star</label>
</div>
<label>What you like / Suggestion</label><textarea name="comment" rows="4" placeholder="Write your comment here..."></textarea>
<button type="submit">Submit Survey</button>
<p style="text-align:center;color:#999;font-size:13px">View answers: <a href="/responses">/responses</a></p>
</div></body></html>`);
    return;
  }

  if (req.method === 'POST' && url === '/submit') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      const data = Object.fromEntries(new URLSearchParams(body));
      data.time = new Date().toLocaleString();
      submissions.push(data);
      res.writeHead(302, {'Location':'/thanks?name=' + encodeURIComponent(data.name||'')});
      res.end();
    });
    return;
  }

  if (req.method === 'GET' && url.startsWith('/thanks')) {
    const name = new URLSearchParams(url.split('?')[1]||'').get('name') || '';
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
    res.end(`<body style="font-family:Arial;text-align:center;padding:40px;background:#f4f6ff"><h1>Thank you, ${esc(name)}!</h1><p>Your survey don submit well well.</p><a href="/">Fill another one</a> | <a href="/responses">See answers</a></body>`);
    return;
  }

  if (req.method === 'GET' && url === '/responses') {
    let list = submissions.length ? submissions.map((s,i)=>`<div style="background:#fff;padding:14px;border-radius:10px;margin:10px 0;text-align:left"><b>${i+1}. ${esc(s.name)}</b> - ${esc(s.phone||'No phone')}<br>Age: ${esc(s.age)} | Music: ${esc(s.music)} | Rating: ${esc(s.rating)} Star<br>${esc(s.comment)}<br><small>${esc(s.time)}</small></div>`).join('') : '<p>No answer yet. Share your link make people fill am.</p>';
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
    res.end(`<body style="font-family:Arial;background:#f4f6ff;padding:20px;text-align:center"><h1>Survey Answers (${submissions.length})</h1>${list}<a href="/">Back to survey</a></body>`);
    return;
  }

  res.writeHead(404, {'Content-Type':'text/plain'});
  res.end('404 Page No Dey');
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => console.log('Server dey run on port ' + PORT));