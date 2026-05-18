function calculate() {
  const gender = document.querySelector('input[name="gender"]:checked').value;
  const age = parseFloat(document.getElementById('age').value);
  const height = parseFloat(document.getElementById('height').value);
  const weight = parseFloat(document.getElementById('weight').value);
  const activity = parseFloat(document.getElementById('activity').value);

  if (!age || !height || !weight) {
    alert('กรุณากรอกข้อมูลให้ครบถ้วน');
    return;
  }

  // BMI
  const heightM = height / 100;
  const bmi = weight / (heightM * heightM);

  // BMR (Mifflin-St Jeor)
  let bmr;
  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }

  // TDEE
  const tdee = bmr * activity;

  // Display
  document.getElementById('bmi-value').textContent = bmi.toFixed(1);
  document.getElementById('bmi-status').innerHTML = getBMIStatus(bmi);

  document.getElementById('bmr-value').textContent = Math.round(bmr).toLocaleString() + ' kcal';
  document.getElementById('tdee-value').textContent = Math.round(tdee).toLocaleString() + ' kcal';

  document.getElementById('lose-value').textContent = Math.round(tdee - 500).toLocaleString();
  document.getElementById('maintain-value').textContent = Math.round(tdee).toLocaleString();
  document.getElementById('gain-value').textContent = Math.round(tdee + 500).toLocaleString();

  document.getElementById('results').style.display = 'grid';
  document.getElementById('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function getBMIStatus(bmi) {
  if (bmi < 18.5) return '<span class="bmi-badge" style="background:#ebf8ff;color:#2b6cb0">ผอม (Underweight)</span>';
  if (bmi < 25)   return '<span class="bmi-badge" style="background:#f0fff4;color:#276749">ปกติ (Normal)</span>';
  if (bmi < 30)   return '<span class="bmi-badge" style="background:#fffaf0;color:#c05621">น้ำหนักเกิน (Overweight)</span>';
  return '<span class="bmi-badge" style="background:#fff5f5;color:#c53030">อ้วน (Obese)</span>';
}
