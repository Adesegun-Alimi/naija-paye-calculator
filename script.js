document.getElementById('salaryForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const gross = parseFloat(document.getElementById('grossIncome').value);
  if (!gross || gross <= 0) return alert("Please enter a valid amount.");
  
  // Deductions
  const pension = gross * 0.08;
  const nhf = gross * 0.025;
  
  // CRA = higher of ₦200,000 annually or (1% + 20%) of annual gross
  const annualGross = gross * 12;
  const craAnnual = Math.max(200000, (0.01 * annualGross) + (0.20 * annualGross));
  const craMontly = craAnnual / 12;
  
  const taxable = Math.max(0, gross - (pension + nhf + craMontly));
  
  // Apply graduated tax bands (ANNUAL then divide by 12)
  const annualTaxable = taxable * 12;
  let remaining = annualTaxable;
  let annualPaye = 0;
  
  const bands = [
    { limit: 300000, rate: 0.07 },
    { limit: 300000, rate: 0.11 },
    { limit: 500000, rate: 0.15 },
    { limit: 500000, rate: 0.19 },
    { limit: 1600000, rate: 0.21 },
  ];
  
  for (let band of bands) {
    if (remaining > band.limit) {
      annualPaye += band.limit * band.rate;
      remaining -= band.limit;
    } else {
      annualPaye += remaining * band.rate;
      remaining = 0;
      break;
    }
  }
  
  if (remaining > 0) annualPaye += remaining * 0.24;
  
  const paye = annualPaye / 12; // Monthly PAYE
  const net = gross - pension - nhf - paye;
  
  // Display results
  document.getElementById('gross').textContent = gross.toLocaleString();
  document.getElementById('pension').textContent = pension.toLocaleString();
  document.getElementById('nhf').textContent = nhf.toLocaleString();
  document.getElementById('taxable').textContent = taxable.toLocaleString();
  document.getElementById('paye').textContent = paye.toLocaleString();
  document.getElementById('net').textContent = net.toLocaleString();
  document.getElementById('result').classList.remove('hidden');
});

// PDF Download - FIXED SYNTAX
document.getElementById('downloadBtn').addEventListener('click', () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  
  const gross = document.getElementById('gross').textContent;
  const pension = document.getElementById('pension').textContent;
  const nhf = document.getElementById('nhf').textContent;
  const taxable = document.getElementById('taxable').textContent;
  const paye = document.getElementById('paye').textContent;
  const net = document.getElementById('net').textContent;
  
  doc.setFont("helvetica", "bold");
  doc.text("Naija Salary & PAYE Payslip", 20, 20);
  doc.setFont("helvetica", "normal");
  doc.text(`Gross Salary: ₦${gross}`, 20, 40);
  doc.text(`Pension (8%): ₦${pension}`, 20, 50);
  doc.text(`NHF (2.5%): ₦${nhf}`, 20, 60);
  doc.text(`Taxable Income: ₦${taxable}`, 20, 70);
  doc.text(`PAYE (Tax): ₦${paye}`, 20, 80);
  doc.text(`Net Salary: ₦${net}`, 20, 90);
  doc.setFontSize(10);
  doc.text("Generated via CodebyGideon | naijasalarycalc.com", 20, 110);
  
  doc.save("Naija_Payslip.pdf");
});