const fs = require('fs');
const path = require('path');

// Dark theme colors
const DARK_BG = '#0a0e14';
const GLOW_GREEN = '#00ff88';

const publicDir = path.join(__dirname, 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

console.log('🎨 다크 테마 아이콘 생성 중...');

try {
  const { createCanvas } = require('canvas');

  [192, 512].forEach(size => {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');

    // 다크 배경
    ctx.fillStyle = DARK_BG;
    ctx.fillRect(0, 0, size, size);

    // 둥근 모서리 마스크
    const radius = size * 0.18;
    ctx.globalCompositeOperation = 'source-over';

    // 네온 글로우 효과
    ctx.shadowColor = GLOW_GREEN;
    ctx.shadowBlur = size * 0.1;

    // 연료 펌프 아이콘 (심플한 도형으로)
    const centerX = size / 2;
    const centerY = size / 2;
    const iconSize = size * 0.4;

    // 주유기 본체
    ctx.fillStyle = GLOW_GREEN;
    ctx.beginPath();
    ctx.roundRect(
      centerX - iconSize * 0.35,
      centerY - iconSize * 0.5,
      iconSize * 0.5,
      iconSize * 0.9,
      size * 0.03
    );
    ctx.fill();

    // 주유기 노즐
    ctx.beginPath();
    ctx.moveTo(centerX + iconSize * 0.15, centerY - iconSize * 0.3);
    ctx.lineTo(centerX + iconSize * 0.45, centerY - iconSize * 0.1);
    ctx.lineTo(centerX + iconSize * 0.45, centerY + iconSize * 0.1);
    ctx.lineTo(centerX + iconSize * 0.15, centerY);
    ctx.closePath();
    ctx.fill();

    // 주유기 호스
    ctx.lineWidth = size * 0.03;
    ctx.strokeStyle = GLOW_GREEN;
    ctx.beginPath();
    ctx.moveTo(centerX + iconSize * 0.15, centerY - iconSize * 0.15);
    ctx.quadraticCurveTo(
      centerX + iconSize * 0.3,
      centerY + iconSize * 0.2,
      centerX + iconSize * 0.15,
      centerY + iconSize * 0.4
    );
    ctx.stroke();

    // PNG 저장
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(path.join(publicDir, `icon-${size}.png`), buffer);
    console.log(`✅ icon-${size}.png 생성 완료`);
  });

  console.log('🎉 아이콘 생성 완료!');

} catch (err) {
  console.log('⚠️  canvas 패키지가 없습니다.');
  console.log('💡 npm install canvas 후 다시 실행하세요.');
}
