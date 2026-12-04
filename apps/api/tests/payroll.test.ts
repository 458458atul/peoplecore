describe('Payroll Calculation Logic', () => {
  it('should calculate gross and net salary correctly', () => {
    const basic = 50000;
    const hra = 20000;
    const allowances = 10000;
    
    const gross = basic + hra + allowances;
    const tax = gross * 0.10; // 10% tax
    const net = gross - tax;

    // Assertions (Yahan hum check kar rahe hain ki calculation sahi hai ya nahi)
    expect(gross).toBe(80000);
    expect(tax).toBe(8000);
    expect(net).toBe(72000);
  });
});