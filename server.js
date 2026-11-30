// 문맥 연금술사 - 표준 Node.js 내장 모듈 기반 정적 웹 서버 (외부 패키지 의존성 없음)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3000;
const BASE_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  // CORS 헤더 설정
  res.setHeader('Access-Control-Allow-Origin', '*');

  let reqPath = decodeURI(req.url.split('?')[0]);

  // 국립국어원 표준국어대사전 Open API 프록시 라우트
  if (reqPath.startsWith('/api/nikl/search')) {
    const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const queryWord = (urlObj.searchParams.get('q') || '').trim();
    const apiKey = (urlObj.searchParams.get('key') || process.env.NIKL_API_KEY || '').trim();

    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    if (!queryWord) {
      res.writeHead(400);
      res.end(JSON.stringify({ success: false, message: '단어(q)를 입력해주세요.' }));
      return;
    }

    if (!apiKey) {
      res.writeHead(200);
      res.end(JSON.stringify({ 
        success: false, 
        hasApiKey: false,
        message: '국립국어원 Open API 인증키가 설정되지 않았습니다. 자체 탑재 표준국어대사전 DB를 사용합니다.' 
      }));
      return;
    }

    // 국립국어원 표준국어대사전 Open API 호출 (Node 18+ 글로벌 fetch 활용)
    const apiUrl = `https://stdict.korean.go.kr/api/search.do?key=${encodeURIComponent(apiKey)}&type_search=search&req_type=json&q=${encodeURIComponent(queryWord)}`;

    fetch(apiUrl)
      .then(r => r.json())
      .then(data => {
        try {
          const items = data?.channel?.item;
          if (items && items.length > 0) {
            const firstItem = items[0];
            const sense = Array.isArray(firstItem.sense) ? firstItem.sense[0] : firstItem.sense;
            const definition = (sense?.definition || '').replace(/<[^>]*>/g, '').trim();
            const pos = sense?.pos || '명사';

            res.writeHead(200);
            res.end(JSON.stringify({
              success: true,
              word: firstItem.word || queryWord,
              definition,
              pos,
              source: '국립국어원 표준국어대사전 Open API (실시간)'
            }));
            return;
          }
        } catch (e) {}

        res.writeHead(200);
        res.end(JSON.stringify({
          success: false,
          hasApiKey: true,
          message: '국립국어원 검색 결과가 없거나 파싱할 수 없습니다.'
        }));
      })
      .catch(err => {
        res.writeHead(200);
        res.end(JSON.stringify({
          success: false,
          hasApiKey: true,
          message: `국립국어원 API 호출 실패: ${err.message}`
        }));
      });
    return;
  }

  if (reqPath === '/' || reqPath === '') {
    reqPath = '/index.html';
  }

  const safePath = path.normalize(reqPath).replace(/^(\.\.[\/\\])+/, '');
  const filePath = path.join(BASE_DIR, safePath);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found: 파일을 찾을 수 없습니다.');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`=======================================================`);
  console.log(`✨ 문맥 연금술사 웹앱이 성공적으로 실행되었습니다!`);
  console.log(`👉 브라우저 접속 주소: http://localhost:${PORT}`);
  console.log(`=======================================================`);
});
