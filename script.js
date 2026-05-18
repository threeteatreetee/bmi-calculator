function calculate() {
  const gender = document.querySelector('input[name="gender"]:checked').value;
  const age = parseFloat(document.getElementById('age').value);
  const height = parseFloat(document.getElementById('height').value);
  const weight = parseFloat(document.getElementById('weight').value);
  const activity = parseFloat(document.getElementById('activity').value);
  const sleep = parseFloat(document.getElementById('sleep').value);
  const goal = document.querySelector('input[name="goal"]:checked').value;

  if (!age || !height || !weight) {
    alert('กรุณากรอกข้อมูลให้ครบถ้วน');
    return;
  }

  // BMI
  const heightM = height / 100;
  const bmi = weight / (heightM * heightM);

  // BMR (Mifflin-St Jeor)
  const bmr = gender === 'male'
    ? 10 * weight + 6.25 * height - 5 * age + 5
    : 10 * weight + 6.25 * height - 5 * age - 161;

  // TDEE
  const tdee = bmr * activity;

  // Target calories by goal
  const targetCal = { lose: tdee - 500, maintain: tdee, gain: tdee + 300 };

  // Macros by goal (g per kg body weight for protein, % for carb/fat)
  const macroRatio = {
    lose:     { protein: 2.2, carbPct: 0.35, fatPct: 0.25 },
    maintain: { protein: 1.6, carbPct: 0.50, fatPct: 0.25 },
    gain:     { protein: 2.0, carbPct: 0.50, fatPct: 0.20 },
  };

  const ratio = macroRatio[goal];
  const cal = targetCal[goal];
  const proteinG = Math.round(ratio.protein * weight);
  const proteinKcal = proteinG * 4;
  const fatKcal = Math.round(cal * ratio.fatPct);
  const fatG = Math.round(fatKcal / 9);
  const carbKcal = Math.round(cal - proteinKcal - fatKcal);
  const carbG = Math.round(carbKcal / 4);

  // Sleep recommendation (National Sleep Foundation)
  const sleepRec = getSleepRec(age);

  // Micronutrients (DRI - National Academies of Medicine)
  const micros = getMicros(age, gender);

  // Render
  renderBasic(bmi, bmr, tdee);
  renderCalories(targetCal, goal);
  renderMacros(goal, proteinG, proteinKcal, carbG, carbKcal, fatG, fatKcal, cal);
  if (!isNaN(sleep)) renderSleep(sleep, sleepRec, age);
  renderMicros(micros);
  renderFood(goal);
  renderPrompt({ gender, age, height, weight, activity, goal, sleep, sleepRec,
    bmi, tdee, cal, proteinG, carbG, fatG });

  document.getElementById('results').style.display = 'block';
  document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
}

function renderBasic(bmi, bmr, tdee) {
  document.getElementById('bmi-value').textContent = bmi.toFixed(1);
  document.getElementById('bmi-status').innerHTML = getBMIBadge(bmi);
  document.getElementById('bmr-value').textContent = Math.round(bmr).toLocaleString();
  document.getElementById('tdee-value').textContent = Math.round(tdee).toLocaleString();
}

function renderCalories(targetCal, goal) {
  document.getElementById('calorie-target').innerHTML = `
    <div class="cal-pill lose ${goal === 'lose' ? 'active' : ''}">
      <div class="cal-num">${Math.round(targetCal.lose).toLocaleString()}</div>
      <div class="cal-label">ลดไขมัน</div>
      <div class="cal-sub">TDEE − 500 kcal</div>
    </div>
    <div class="cal-pill maintain ${goal === 'maintain' ? 'active' : ''}">
      <div class="cal-num">${Math.round(targetCal.maintain).toLocaleString()}</div>
      <div class="cal-label">รักษาน้ำหนัก</div>
      <div class="cal-sub">= TDEE</div>
    </div>
    <div class="cal-pill gain ${goal === 'gain' ? 'active' : ''}">
      <div class="cal-num">${Math.round(targetCal.gain).toLocaleString()}</div>
      <div class="cal-label">เพิ่มกล้ามเนื้อ</div>
      <div class="cal-sub">TDEE + 300 kcal</div>
    </div>
  `;
}

function renderMacros(goal, proteinG, proteinKcal, carbG, carbKcal, fatG, fatKcal, cal) {
  const desc = {
    lose: 'โปรตีนสูงเพื่อรักษากล้ามเนื้อขณะลดไขมัน ลดคาร์บเล็กน้อย',
    maintain: 'สัดส่วนสมดุลสำหรับสุขภาพดีในระยะยาว',
    gain: 'โปรตีนสูง + คาร์บเพียงพอเพื่อกระตุ้นการสร้างกล้ามเนื้อ',
  };
  document.getElementById('macro-desc').textContent = desc[goal];
  document.getElementById('macro-grid').innerHTML = `
    <div class="macro-item protein">
      <div class="macro-name">โปรตีน</div>
      <div class="macro-gram">${proteinG}g</div>
      <div class="macro-kcal">${proteinKcal} kcal</div>
      <div class="macro-pct">${Math.round(proteinKcal / cal * 100)}% ของแคลอรีทั้งหมด</div>
    </div>
    <div class="macro-item carb">
      <div class="macro-name">คาร์โบไฮเดรต</div>
      <div class="macro-gram">${carbG}g</div>
      <div class="macro-kcal">${carbKcal} kcal</div>
      <div class="macro-pct">${Math.round(carbKcal / cal * 100)}% ของแคลอรีทั้งหมด</div>
    </div>
    <div class="macro-item fat">
      <div class="macro-name">ไขมัน</div>
      <div class="macro-gram">${fatG}g</div>
      <div class="macro-kcal">${fatKcal} kcal</div>
      <div class="macro-pct">${Math.round(fatKcal / cal * 100)}% ของแคลอรีทั้งหมด</div>
    </div>
  `;
}

function renderSleep(sleep, rec, age) {
  let cls, icon, status, detail;
  if (sleep >= rec.min && sleep <= rec.max) {
    cls = 'sleep-ok'; icon = '😴'; status = 'การนอนของคุณอยู่ในเกณฑ์ดี';
    detail = `คุณนอน ${sleep} ชม. ค่าแนะนำสำหรับอายุ ${age} ปี คือ ${rec.min}–${rec.max} ชม./คืน`;
  } else if (sleep < rec.min) {
    cls = 'sleep-bad'; icon = '⚠️'; status = 'นอนน้อยเกินไป';
    detail = `คุณนอน ${sleep} ชม. ควรนอนอย่างน้อย ${rec.min} ชม. การนอนน้อยเพิ่มความเสี่ยงโรคหัวใจ ภูมิคุ้มกันต่ำ และกระทบการสร้างกล้ามเนื้อ`;
  } else {
    cls = 'sleep-warn'; icon = '💤'; status = 'นอนมากกว่าค่าแนะนำ';
    detail = `คุณนอน ${sleep} ชม. ค่าแนะนำคือ ${rec.min}–${rec.max} ชม. การนอนมากเกินไปอาจสัมพันธ์กับความอ่อนเพลียหรือภาวะบางอย่าง`;
  }
  document.getElementById('sleep-result').innerHTML = `
    <div class="sleep-box ${cls}">
      <div class="sleep-icon">${icon}</div>
      <div>
        <div class="sleep-status">${status}</div>
        <div class="sleep-detail">${detail}</div>
      </div>
    </div>
  `;
}

function renderMicros(micros) {
  document.getElementById('micro-grid').innerHTML = micros.map(m => `
    <div class="micro-item">
      <div>
        <div class="micro-name">${m.name}</div>
        <div class="micro-why">${m.why}</div>
      </div>
      <div class="micro-amount">${m.amount}</div>
    </div>
  `).join('');
}

function renderFood(goal) {
  const foods = {
    lose: {
      protein: ['อกไก่', 'ปลาทูน่า', 'ปลาแซลมอน', 'ไข่ขาว', 'เต้าหู้', 'กุ้ง'],
      carb: ['ข้าวกล้อง', 'มันเทศ', 'ข้าวโอ๊ต', 'ควินัว'],
      fat: ['อะโวคาโด', 'น้ำมันมะกอก', 'ถั่วอัลมอนด์'],
      veg: ['บรอกโคลี', 'ผักโขม', 'แตงกวา', 'มะเขือเทศ', 'กะหล่ำปลี'],
    },
    maintain: {
      protein: ['อกไก่', 'ปลา', 'ไข่', 'เนื้อวัวไม่ติดมัน', 'ถั่วเหลือง'],
      carb: ['ข้าวกล้อง', 'ขนมปังโฮลวีท', 'มันเทศ', 'ผลไม้'],
      fat: ['อะโวคาโด', 'น้ำมันมะกอก', 'ปลาทะเล', 'ถั่วรวม'],
      veg: ['ผักใบเขียว', 'แครอท', 'ฟักทอง', 'มะเขือเทศ'],
    },
    gain: {
      protein: ['อกไก่', 'เนื้อวัว', 'ปลาแซลมอน', 'ไข่ทั้งฟอง', 'นม', 'Greek yogurt'],
      carb: ['ข้าวขาว', 'ข้าวกล้อง', 'มันเทศ', 'พาสต้า', 'กล้วย', 'ข้าวโอ๊ต'],
      fat: ['ถั่วรวม', 'เนยถั่ว', 'อะโวคาโด', 'น้ำมันมะกอก'],
      veg: ['บรอกโคลี', 'ผักโขม', 'ผักรวม'],
    },
  };

  const f = foods[goal];
  document.getElementById('food-recommend').innerHTML = `
    <div class="food-section">
      <h3>โปรตีน — กินทุกมื้อ</h3>
      <div class="food-tags">${f.protein.map(x => `<span class="food-tag protein">${x}</span>`).join('')}</div>
    </div>
    <div class="food-section">
      <h3>คาร์โบไฮเดรต — เลือกชนิดดี</h3>
      <div class="food-tags">${f.carb.map(x => `<span class="food-tag carb">${x}</span>`).join('')}</div>
    </div>
    <div class="food-section">
      <h3>ไขมันดี</h3>
      <div class="food-tags">${f.fat.map(x => `<span class="food-tag fat">${x}</span>`).join('')}</div>
    </div>
    <div class="food-section">
      <h3>ผักและใยอาหาร</h3>
      <div class="food-tags">${f.veg.map(x => `<span class="food-tag veg">${x}</span>`).join('')}</div>
    </div>
  `;
}

function getSleepRec(age) {
  if (age <= 13) return { min: 9, max: 11 };
  if (age <= 17) return { min: 8, max: 10 };
  if (age <= 25) return { min: 7, max: 9 };
  if (age <= 64) return { min: 7, max: 9 };
  return { min: 7, max: 8 };
}

function getMicros(age, gender) {
  const isFemale = gender === 'female';

  // Calcium (mg) — National Academies DRI
  const calcium = age <= 18 ? '1,300 mg' : age <= 50 ? '1,000 mg' : isFemale ? '1,200 mg' : age <= 70 ? '1,000 mg' : '1,200 mg';

  // Iron (mg)
  const iron = isFemale && age <= 50 ? '18 mg' : '8 mg';

  // Vitamin D (mcg)
  const vitD = age >= 71 ? '20 mcg (800 IU)' : '15 mcg (600 IU)';

  // Vitamin C (mg)
  const vitC = isFemale ? '75 mg' : '90 mg';

  // Protein (already in macros — show as reference)
  const potassium = '3,400 mg';

  // Magnesium (mg)
  const magnesium = isFemale
    ? (age <= 18 ? '360 mg' : age <= 30 ? '310 mg' : '320 mg')
    : (age <= 18 ? '410 mg' : age <= 30 ? '400 mg' : '420 mg');

  // Fiber (g)
  const fiber = isFemale ? (age <= 50 ? '25 g' : '21 g') : (age <= 50 ? '38 g' : '30 g');

  // Zinc (mg)
  const zinc = isFemale ? '8 mg' : '11 mg';

  return [
    { name: 'แคลเซียม', why: 'กระดูกและฟัน', amount: calcium },
    { name: 'ธาตุเหล็ก', why: 'สร้างเม็ดเลือดแดง', amount: iron },
    { name: 'วิตามิน D', why: 'ดูดซึมแคลเซียม ภูมิคุ้มกัน', amount: vitD },
    { name: 'วิตามิน C', why: 'ภูมิคุ้มกัน ผิวพรรณ', amount: vitC },
    { name: 'โพแทสเซียม', why: 'ความดันโลหิต หัวใจ', amount: potassium },
    { name: 'แมกนีเซียม', why: 'กล้ามเนื้อ ประสาท', amount: magnesium },
    { name: 'ใยอาหาร', why: 'ลำไส้ ควบคุมน้ำตาล', amount: fiber },
    { name: 'สังกะสี (Zinc)', why: 'ซ่อมแซมเซลล์ กล้ามเนื้อ', amount: zinc },
  ];
}

function getBMIBadge(bmi) {
  if (bmi < 18.5) return '<span class="bmi-badge" style="background:#ebf8ff;color:#2b6cb0">ผอม (Underweight)</span>';
  if (bmi < 25)   return '<span class="bmi-badge" style="background:#f0fff4;color:#276749">ปกติ (Normal)</span>';
  if (bmi < 30)   return '<span class="bmi-badge" style="background:#fffaf0;color:#c05621">น้ำหนักเกิน (Overweight)</span>';
  return '<span class="bmi-badge" style="background:#fff5f5;color:#c53030">อ้วน (Obese)</span>';
}

function getBMIText(bmi) {
  if (bmi < 18.5) return 'ผอม (Underweight)';
  if (bmi < 25)   return 'ปกติ (Normal)';
  if (bmi < 30)   return 'น้ำหนักเกิน (Overweight)';
  return 'อ้วน (Obese)';
}

function getGoalText(goal) {
  return { lose: 'ลดไขมัน', maintain: 'รักษาน้ำหนัก', gain: 'เพิ่มกล้ามเนื้อ' }[goal];
}

function getActivityText(activity) {
  const map = {
    '1.2': 'ไม่ค่อยออกกำลังกาย', '1.375': 'ออกกำลังกายเบา 1-3 วัน/สัปดาห์',
    '1.55': 'ออกกำลังกายปานกลาง 3-5 วัน/สัปดาห์',
    '1.725': 'ออกกำลังกายหนัก 6-7 วัน/สัปดาห์', '1.9': 'นักกีฬา/งานหนักมาก',
  };
  return map[String(activity)] || '';
}

function buildPrompt({ gender, age, height, weight, activity, goal, sleep, sleepRec,
    bmi, tdee, cal, proteinG, carbG, fatG }) {
  const sleepLine = !isNaN(sleep)
    ? `- การนอน: ${sleep} ชม./คืน (แนะนำ ${sleepRec.min}–${sleepRec.max} ชม. สำหรับอายุนี้)`
    : '';

  return `ข้อมูลสุขภาพของฉัน (คำนวณโดย BMI/TDEE Calculator):

ข้อมูลพื้นฐาน:
- เพศ: ${gender === 'male' ? 'ชาย' : 'หญิง'}
- อายุ: ${age} ปี
- น้ำหนัก: ${weight} กก. | ส่วนสูง: ${height} ซม.
- ระดับกิจกรรม: ${getActivityText(activity)}
${sleepLine}

ผลการวิเคราะห์:
- BMI: ${bmi.toFixed(1)} (${getBMIText(bmi)})
- TDEE: ${Math.round(tdee)} kcal/วัน
- เป้าหมายแคลอรี (${getGoalText(goal)}): ${Math.round(cal)} kcal/วัน

เป้าหมาย Macronutrients ต่อวัน:
- โปรตีน: ${proteinG}g
- คาร์โบไฮเดรต: ${carbG}g
- ไขมัน: ${fatG}g

เป้าหมายสุขภาพ: ${getGoalText(goal)}

โปรดแนะนำแผนอาหารไทย 3 มื้อสำหรับ 1 วัน ที่เหมาะสมกับข้อมูลข้างต้น พร้อมระบุปริมาณโดยประมาณและเหตุผลที่เลือกอาหารนั้น`;
}

let _currentPrompt = '';

function renderPrompt(data) {
  _currentPrompt = buildPrompt(data);
  document.getElementById('prompt-box').textContent = _currentPrompt;
}

function openAI(service) {
  const encoded = encodeURIComponent(_currentPrompt);
  const urls = {
    claude:  `https://claude.ai/new?q=${encoded}`,
    chatgpt: `https://chatgpt.com/?q=${encoded}`,
  };
  window.open(urls[service], '_blank');
}

function copyPrompt() {
  navigator.clipboard.writeText(_currentPrompt).then(() => {
    const el = document.getElementById('copy-confirm');
    el.style.display = 'block';
    setTimeout(() => { el.style.display = 'none'; }, 2000);
  });
}
