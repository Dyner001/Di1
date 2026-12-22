const finiteNonNegative = (value, label) => {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) throw new RangeError(`${label} phải là số không âm.`);
  return number;
};

const finiteNumber = (value, label) => {
  const number = Number(value);
  if (!Number.isFinite(number)) throw new RangeError(`${label} phải là số hữu hạn.`);
  return number;
};

export function calculateMarket({ demandIntercept = 100, demandSlope = 2, supplyIntercept = 20, supplySlope = 2, price = 20 }) {
  const a = finiteNonNegative(demandIntercept, 'Hệ số cầu');
  const b = finiteNonNegative(demandSlope, 'Độ dốc cầu');
  const c = finiteNonNegative(supplyIntercept, 'Hệ số cung');
  const d = finiteNonNegative(supplySlope, 'Độ dốc cung');
  const p = finiteNonNegative(price, 'Giá');
  const quantityDemanded = Math.max(0, a - b * p);
  const quantitySupplied = Math.max(0, c + d * p);
  return { price: p, quantityDemanded, quantitySupplied, shortage: Math.max(0, quantityDemanded - quantitySupplied), surplus: Math.max(0, quantitySupplied - quantityDemanded), state: quantityDemanded > quantitySupplied ? 'shortage' : quantitySupplied > quantityDemanded ? 'surplus' : 'equilibrium' };
}

export function calculateEquilibrium({ demandIntercept, demandSlope, supplyIntercept, supplySlope }) {
  const a = finiteNonNegative(demandIntercept, 'Hệ số cầu');
  const b = finiteNonNegative(demandSlope, 'Độ dốc cầu');
  const c = finiteNonNegative(supplyIntercept, 'Hệ số cung');
  const d = finiteNonNegative(supplySlope, 'Độ dốc cung');
  if (b + d === 0) throw new RangeError('Không xác định được cân bằng khi hai đường đều không có độ dốc.');
  const price = Math.max(0, (a - c) / (b + d));
  return { price, quantity: Math.max(0, a - b * price) };
}

export function calculateCpi({ currentBasketCost, baseBasketCost }) {
  const current = finiteNonNegative(currentBasketCost, 'Chi phí giỏ hàng hiện tại');
  const base = finiteNonNegative(baseBasketCost, 'Chi phí giỏ hàng năm gốc');
  if (base === 0) throw new RangeError('Chi phí giỏ hàng năm gốc phải lớn hơn 0.');
  return current / base * 100;
}

export function calculateInflation({ currentCpi, previousCpi }) {
  const current = finiteNonNegative(currentCpi, 'CPI hiện tại');
  const previous = finiteNonNegative(previousCpi, 'CPI kỳ trước');
  if (previous === 0) throw new RangeError('CPI kỳ trước phải lớn hơn 0.');
  return (current - previous) / previous * 100;
}

export function calculateUnemploymentRate({ unemployed, laborForce }) {
  const people = finiteNonNegative(unemployed, 'Số người thất nghiệp');
  const force = finiteNonNegative(laborForce, 'Lực lượng lao động');
  if (force === 0) throw new RangeError('Lực lượng lao động phải lớn hơn 0.');
  if (people > force) throw new RangeError('Số người thất nghiệp không thể vượt lực lượng lao động.');
  return people / force * 100;
}

export function calculateGdp({ consumption, investment, governmentSpending, exports, imports }) {
  const C = finiteNonNegative(consumption, 'Tiêu dùng');
  const I = finiteNonNegative(investment, 'Đầu tư');
  const G = finiteNonNegative(governmentSpending, 'Chi tiêu chính phủ');
  const X = finiteNonNegative(exports, 'Xuất khẩu');
  const M = finiteNonNegative(imports, 'Nhập khẩu');
  return C + I + G + X - M;
}

export function calculateMidpointElasticity({ price1, quantity1, price2, quantity2 }) {
  const p1 = finiteNonNegative(price1, 'Giá ban đầu');
  const p2 = finiteNonNegative(price2, 'Giá mới');
  const q1 = finiteNonNegative(quantity1, 'Lượng ban đầu');
  const q2 = finiteNonNegative(quantity2, 'Lượng mới');
  const averagePrice = (p1 + p2) / 2;
  const averageQuantity = (q1 + q2) / 2;
  if (averagePrice === 0 || averageQuantity === 0) throw new RangeError('Giá và lượng trung bình phải lớn hơn 0 để tính độ co giãn.');
  const percentChangePrice = (p2 - p1) / averagePrice * 100;
  const percentChangeQuantity = (q2 - q1) / averageQuantity * 100;
  const value = percentChangeQuantity / percentChangePrice;
  const absolute = Math.abs(value);
  const type = absolute > 1 ? 'co-gian' : absolute < 1 ? 'khong-co-gian' : 'don-vi';
  return { value, absolute, type, percentChangePrice, percentChangeQuantity };
}

export function calculateTotalRevenue({ price, quantity }) {
  return finiteNonNegative(price, 'Giá') * finiteNonNegative(quantity, 'Lượng');
}

export function calculatePpf({ coffeeAllocation = 50, efficiency = 100, maxResources = 100, coffeePerResource = 1, ricePerResource = 2 }) {
  const allocation = Math.min(100, Math.max(0, Number(coffeeAllocation)));
  const eff = Math.min(100, Math.max(0, Number(efficiency)));
  const coffee = maxResources * (allocation / 100) * coffeePerResource * (eff / 100);
  const rice = maxResources * ((100 - allocation) / 100) * ricePerResource * (eff / 100);
  const maxCoffee = maxResources * coffeePerResource;
  const maxRice = maxResources * ricePerResource;
  return {
    coffee, rice, maxCoffee, maxRice, efficiency: eff,
    onFrontier: eff >= 99.999,
    maxCoffeeIfAll: maxResources * coffeePerResource * (eff / 100),
    maxRiceIfAll: maxResources * ricePerResource * (eff / 100),
    opportunityCost: ricePerResource / coffeePerResource
  };
}

export function calculatePriceControl({ policy = 'ceiling', level = 15, base = { a: 100, b: 2, c: 20, d: 2 } }) {
  const equilibrium = calculateEquilibrium({ demandIntercept: base.a, demandSlope: base.b, supplyIntercept: base.c, supplySlope: base.d });
  const price = finiteNonNegative(level, 'Mức giá');
  const binding = policy === 'ceiling' ? price < equilibrium.price : price > equilibrium.price;
  const effective = binding ? price : equilibrium.price;
  const market = calculateMarket({ demandIntercept: base.a, demandSlope: base.b, supplyIntercept: base.c, supplySlope: base.d, price: effective });
  return {
    equilibrium, policy, level: price, binding, effectivePrice: effective,
    quantityDemanded: market.quantityDemanded, quantitySupplied: market.quantitySupplied,
    quantityTraded: Math.min(market.quantityDemanded, market.quantitySupplied),
    shortage: market.shortage, surplus: market.surplus, state: binding ? market.state : 'equilibrium'
  };
}

export function calculateTaxSubsidy({ instrument = 'tax', amount = 5, base = { a: 100, b: 2, c: 20, d: 2 } }) {
  const policy = finiteNonNegative(amount, 'Mức thuế hoặc trợ cấp');
  const { a, b, c, d } = base;
  const equilibrium = calculateEquilibrium({ demandIntercept: a, demandSlope: b, supplyIntercept: c, supplySlope: d });
  const share = d / (b + d);
  const quantityChangePerUnit = (b * d / (b + d)) * policy;
  let buyerPrice, sellerPrice, quantity;
  if (instrument === 'tax') {
    sellerPrice = Math.max(0, equilibrium.price - share * policy);
    buyerPrice = sellerPrice + policy;
    quantity = Math.max(0, equilibrium.quantity - quantityChangePerUnit);
  } else {
    buyerPrice = Math.max(0, equilibrium.price - share * policy);
    sellerPrice = buyerPrice + policy;
    quantity = Math.max(0, Math.min(a, equilibrium.quantity + quantityChangePerUnit));
  }
  const dwl = 0.5 * policy * Math.abs(equilibrium.quantity - quantity);
  return {
    instrument, amount: policy, equilibrium, buyerPrice, sellerPrice, quantity,
    consumerPricePaid: buyerPrice, producerPriceReceived: sellerPrice,
    burdenBuyer: instrument === 'tax' ? policy * share : 0,
    burdenSeller: instrument === 'tax' ? policy * (1 - share) : 0,
    governmentRevenue: instrument === 'tax' ? policy * quantity : 0,
    governmentCost: instrument === 'subsidy' ? policy * quantity : 0,
    dwl
  };
}

export function calculateSurplus({ price = 20, base = { a: 100, b: 2, c: 20, d: 2 } }) {
  const p = finiteNonNegative(price, 'Giá');
  const { a, b, c, d } = base;
  const equilibrium = calculateEquilibrium({ demandIntercept: a, demandSlope: b, supplyIntercept: c, supplySlope: d });
  const market = calculateMarket({ demandIntercept: a, demandSlope: b, supplyIntercept: c, supplySlope: d, price: p });
  const quantity = Math.min(market.quantityDemanded, market.quantitySupplied);
  const demandPriceAt = q => Math.max(0, (a - q) / b);
  const supplyPriceAt = q => Math.max(0, (q - c) / d);
  const integralDemand = q => (a / b) * q - q * q / (2 * b);
  const integralSupply = q => q * q / (2 * d) - (c / d) * q;
  const consumerSurplus = Math.max(0, integralDemand(quantity) - p * quantity);
  const producerSurplus = Math.max(0, p * quantity - integralSupply(quantity));
  const totalSurplus = consumerSurplus + producerSurplus;
  const totalAtEquilibrium = 0.5 * (a / b + c / d) * equilibrium.quantity;
  const deadweightLoss = Math.max(0, totalAtEquilibrium - totalSurplus);
  return { price: p, equilibrium, quantity, quantityDemanded: market.quantityDemanded, quantitySupplied: market.quantitySupplied, consumerSurplus, producerSurplus, totalSurplus, deadweightLoss, state: market.state };
}

export function calculateElasticityScenario({ price = 15, basePrice = 20, base = { a: 100, b: 2 } }) {
  const p2 = finiteNonNegative(price, 'Giá mới');
  const p1 = finiteNonNegative(basePrice, 'Giá ban đầu');
  const q1 = Math.max(0, base.a - base.b * p1);
  const q2 = Math.max(0, base.a - base.b * p2);
  const elasticity = calculateMidpointElasticity({ price1: p1, quantity1: q1, price2: p2, quantity2: q2 });
  return {
    price1: p1, price2: p2, quantity1: q1, quantity2: q2,
    revenue1: p1 * q1, revenue2: p2 * q2, elasticity
  };
}

export function calculateBudgetLine({ income = 300, priceX = 30, priceY = 15, quantityX = 4 }) {
  const I = finiteNonNegative(income, 'Thu nhập');
  const px = finiteNonNegative(priceX, 'Giá hàng X');
  const py = finiteNonNegative(priceY, 'Giá hàng Y');
  if (px === 0 || py === 0) throw new RangeError('Giá hàng hóa phải lớn hơn 0.');
  const qx = finiteNonNegative(quantityX, 'Số lượng hàng X');
  if (qx * px > I + 1e-9) throw new RangeError('Số lượng hàng X vượt quá ngân sách.');
  const maxX = I / px;
  const maxY = I / py;
  const remaining = I - qx * px;
  return { income: I, priceX: px, priceY: py, quantityX: qx, maxX, maxY, remaining, maxYWithX: remaining / py, affordable: true };
}

export function calculateConsumerChoice({ income = 300, priceX = 30, priceY = 15, alpha = 0.5 }) {
  const I = finiteNonNegative(income, 'Thu nhập');
  const px = finiteNonNegative(priceX, 'Giá hàng X');
  const py = finiteNonNegative(priceY, 'Giá hàng Y');
  if (px === 0 || py === 0) throw new RangeError('Giá hàng hóa phải lớn hơn 0.');
  const share = Math.min(0.9, Math.max(0.1, alpha));
  const quantityX = share * I / px;
  const quantityY = (1 - share) * I / py;
  const utility = quantityX ** share * quantityY ** (1 - share);
  return { income: I, priceX: px, priceY: py, alpha: share, quantityX, quantityY, spendingX: quantityX * px, spendingY: quantityY * py, utility, maxX: I / px, maxY: I / py };
}

export function calculateProduction({ labor = 4 }) {
  const L = Math.min(14, Math.max(0, Number(labor)));
  const total = 6 * L * L - 0.5 * L * L * L;
  const marginal = L > 0 ? 12 * L - 1.5 * L * L : 0;
  const average = L > 0 ? total / L : 0;
  const previousTotal = L > 0 ? 6 * (L - 1) ** 2 - 0.5 * (L - 1) ** 3 : 0;
  const discreteMarginal = L > 0 ? total - previousTotal : 0;
  return { labor: L, total, marginal, average, discreteMarginal, maxTotalLabor: 8, peakMarginalLabor: 4, diminishingFrom: 4 };
}

export function calculateCosts({ quantity = 4, fixedCost = 20 }) {
  const q = Math.max(0, Number(quantity));
  const fc = finiteNonNegative(fixedCost, 'Chi phí cố định');
  const vc = 2 * q + 0.5 * q * q;
  const tc = fc + vc;
  const mc = 2 + q;
  const avc = q > 0 ? vc / q : 0;
  const atc = q > 0 ? tc / q : 0;
  const afc = q > 0 ? fc / q : 0;
  return { quantity: q, fixedCost: fc, variableCost: vc, totalCost: tc, marginalCost: mc, averageVariableCost: avc, averageTotalCost: atc, averageFixedCost: afc };
}

export function calculateCompetitiveFirm({ price = 10, fixedCost = 20 }) {
  const p = finiteNonNegative(price, 'Giá thị trường');
  const fc = finiteNonNegative(fixedCost, 'Chi phí cố định');
  const minAvc = 2;
  const shutdownThreshold = minAvc;
  const breakEvenPrice = 2 + Math.sqrt(2 * fc);
  let quantity = 0;
  let decision = 'shutdown';
  if (p >= shutdownThreshold) {
    quantity = Math.max(0, p - 2);
    decision = p >= breakEvenPrice ? 'profit' : 'loss-but-produce';
  }
  const variableCost = 2 * quantity + 0.5 * quantity * quantity;
  const totalCost = fc + variableCost;
  const totalRevenue = p * quantity;
  const profit = totalRevenue - totalCost;
  return { price: p, quantity, totalRevenue, totalCost, fixedCost: fc, variableCost, profit, marginalCostAtQ: 2 + quantity, averageTotalCost: quantity > 0 ? totalCost / quantity : 0, averageVariableCost: quantity > 0 ? variableCost / quantity : 0, shutdownThreshold, breakEvenPrice, decision, economicLossIfShutdown: -fc };
}

export function calculateMonopoly({ quantity = 16, demandIntercept = 20, demandSlope = 0.5, marginalCost = 4 }) {
  const a = finiteNonNegative(demandIntercept, 'Hệ số chặn cầu');
  const b = finiteNonNegative(demandSlope, 'Độ dốc cầu');
  const mc = finiteNonNegative(marginalCost, 'Chi phí cận biên');
  if (b === 0) throw new RangeError('Độ dốc cầu phải lớn hơn 0.');
  const qc = Math.max(0, (a - mc) / b);
  const q = Math.min(qc, Math.max(0, Number(quantity)));
  const price = Math.max(0, a - b * q);
  const marginalRevenue = Math.max(0, a - 2 * b * q);
  const profit = (price - mc) * q;
  const qm = Math.max(0, (a - mc) / (2 * b));
  const pm = a - b * qm;
  const deadweightLoss = 0.5 * (pm - mc) * (qc - qm);
  return { quantity: q, price, marginalRevenue, marginalCost: mc, profit, optimalQuantity: qm, optimalPrice: pm, optimalProfit: (pm - mc) * qm, competitiveQuantity: qc, competitivePrice: mc, deadweightLoss, consumerSurplus: 0.5 * (a - price) * q };
}

export function calculateExternality({ tax = 0, demandIntercept = 50, demandSlope = 0.5, supplyIntercept = -10, supplySlope = 0.5, externalSlope = 0.25 }) {
  const t = finiteNonNegative(tax, 'Thuế mỗi đơn vị');
  const a = demandIntercept, b = demandSlope, c = supplyIntercept, d = supplySlope, e = externalSlope;
  const privateQuantity = Math.max(0, (a - c) / (b + d));
  const privatePrice = a - b * privateQuantity;
  const socialQuantity = Math.max(0, (a - c) / (b + d + e));
  const socialPrice = a - b * socialQuantity;
  const taxAtOptimum = e * socialQuantity;
  const quantity = Math.max(0, (a - c - t) / (b + d));
  const buyerPrice = a - b * quantity;
  const sellerPrice = buyerPrice - t;
  const socialCostAtQuantity = c + (d + e) * quantity;
  const gap = Math.abs(quantity - socialQuantity);
  const deadweightLoss = Math.abs(0.5 * (b + d + e) * gap * gap);
  const externalCost = 0.5 * e * quantity * quantity;
  const taxRevenue = t * quantity;
  return { tax: t, privateQuantity, privatePrice, socialQuantity, socialPrice, taxAtOptimum, quantity, buyerPrice, sellerPrice, externalCost, taxRevenue, deadweightLoss, socialCostAtQuantity, gap };
}

export function calculatePositiveExternality({ subsidy = 0, demandIntercept = 50, demandSlope = 0.5, supplyIntercept = -10, supplySlope = 0.5, externalBenefit = 10 }) {
  const s = finiteNonNegative(subsidy, 'Trợ cấp mỗi đơn vị');
  const a = demandIntercept, b = demandSlope, c = supplyIntercept, d = supplySlope, e = externalBenefit;
  const privateQuantity = Math.max(0, (a - c) / (b + d));
  const privatePrice = a - b * privateQuantity;
  const socialQuantity = Math.max(0, (a + e - c) / (b + d));
  const socialPrice = Math.max(0, a - b * socialQuantity);
  const quantity = Math.max(0, Math.min((a + e) / b, (a + s - c) / (b + d)));
  const buyerPrice = Math.max(0, a - b * quantity);
  const sellerPrice = buyerPrice + s;
  const gap = Math.abs(socialQuantity - quantity);
  const deadweightLoss = 0.5 * (b + d) * gap * gap;
  return { mode: 'positive', subsidy: s, privateQuantity, privatePrice, socialQuantity, socialPrice, optimalSubsidy: e, quantity, buyerPrice, sellerPrice, deadweightLoss, gap };
}

export function calculateLaborMarket({ wage = 20, demandIntercept = 100, demandSlope = 2, supplyIntercept = 20, supplySlope = 2 }) {
  return calculateMarket({ demandIntercept, demandSlope, supplyIntercept, supplySlope, price: wage });
}

export function calculateGdpComponents({ consumption = 65, investment = 22, governmentSpending = 18, exports = 25, imports = 27 }) {
  const C = finiteNonNegative(consumption, 'Tiêu dùng');
  const I = finiteNonNegative(investment, 'Đầu tư');
  const G = finiteNonNegative(governmentSpending, 'Chi tiêu chính phủ');
  const X = finiteNonNegative(exports, 'Xuất khẩu');
  const M = finiteNonNegative(imports, 'Nhập khẩu');
  const gdp = C + I + G + X - M;
  if (gdp <= 0) throw new RangeError('GDP phải lớn hơn 0 để tính tỷ trọng các thành phần.');
  const netExports = X - M;
  return { consumption: C, investment: I, governmentSpending: G, exports: X, imports: M, gdp, netExports, shares: { consumption: C / gdp * 100, investment: I / gdp * 100, government: G / gdp * 100, netExports: netExports / gdp * 100 } };
}

export function calculateGdpDeflator({ priceA = 36, priceB = 30, quantityA = 110, quantityB = 90, basePriceA = 30, basePriceB = 25, baseQuantityA = 100, baseQuantityB = 80 }) {
  const values = [priceA, priceB, quantityA, quantityB, basePriceA, basePriceB, baseQuantityA, baseQuantityB].map((value, index) => finiteNonNegative(value, `Tham số ${index + 1}`));
  const [pa, pb, qa, qb, p0a, p0b, q0a, q0b] = values;
  const nominalCurrent = pa * qa + pb * qb;
  const realCurrent = p0a * qa + p0b * qb;
  const nominalBase = p0a * q0a + p0b * q0b;
  const realBase = nominalBase;
  const deflator = realCurrent > 0 ? nominalCurrent / realCurrent * 100 : 0;
  const nominalGrowth = nominalBase > 0 ? (nominalCurrent - nominalBase) / nominalBase * 100 : 0;
  const realGrowth = realBase > 0 ? (realCurrent - realBase) / realBase * 100 : 0;
  return { nominalCurrent, realCurrent, nominalBase, realBase, deflator, nominalGrowth, realGrowth };
}

export function calculateCpiBasket({ coffeePrice = 30, mealPrice = 40, busPrice = 12, previousCpi = 100, basePrices = { coffee: 25, meal: 35, bus: 10 }, quantities = { coffee: 2, meal: 30, bus: 20 } }) {
  const cp = finiteNonNegative(coffeePrice, 'Giá cà phê');
  const mp = finiteNonNegative(mealPrice, 'Giá cơm');
  const bp = finiteNonNegative(busPrice, 'Giá xe buýt');
  const prev = finiteNonNegative(previousCpi, 'CPI kỳ trước');
  if (prev === 0) throw new RangeError('CPI kỳ trước phải lớn hơn 0.');
  const baseCost = basePrices.coffee * quantities.coffee + basePrices.meal * quantities.meal + basePrices.bus * quantities.bus;
  const currentCost = cp * quantities.coffee + mp * quantities.meal + bp * quantities.bus;
  const cpi = calculateCpi({ currentBasketCost: currentCost, baseBasketCost: baseCost });
  const inflation = calculateInflation({ currentCpi: cpi, previousCpi: prev });
  return { baseCost, currentCost, cpi, inflation, previousCpi: prev, items: [
    { key: 'coffee', label: 'Cà phê sữa (ly)', quantity: quantities.coffee, basePrice: basePrices.coffee, currentPrice: cp, baseCost: basePrices.coffee * quantities.coffee, currentCost: cp * quantities.coffee },
    { key: 'meal', label: 'Suất cơm', quantity: quantities.meal, basePrice: basePrices.meal, currentPrice: mp, baseCost: basePrices.meal * quantities.meal, currentCost: mp * quantities.meal },
    { key: 'bus', label: 'Lượt xe buýt', quantity: quantities.bus, basePrice: basePrices.bus, currentPrice: bp, baseCost: basePrices.bus * quantities.bus, currentCost: bp * quantities.bus }
  ] };
}

export function calculateUnemployment({ population = 98, laborForce = 70, unemployed = 4 }) {
  const pop = finiteNonNegative(population, 'Dân số');
  const forceInput = finiteNonNegative(laborForce, 'Lực lượng lao động');
  const jobless = finiteNonNegative(unemployed, 'Số người thất nghiệp');
  if (pop === 0) throw new RangeError('Dân số phải lớn hơn 0.');
  const force = Math.min(forceInput, pop);
  if (jobless > force) throw new RangeError('Số người thất nghiệp không thể vượt lực lượng lao động.');
  const employed = force - jobless;
  const outside = pop - force;
  return { population: pop, laborForce: force, employed, unemployed: jobless, outsideLaborForce: outside, unemploymentRate: calculateUnemploymentRate({ unemployed: jobless, laborForce: force }), laborForceParticipationRate: force / pop * 100, employmentRatio: employed / pop * 100 };
}

export function calculateBusinessCycle({ year = 5 }) {
  const t = Math.min(12, Math.max(0, Number(year)));
  const potential = 100 * Math.pow(1.05, t);
  const deviation = 0.06 * Math.sin(2 * Math.PI * t / 8);
  const nextDeviation = 0.06 * Math.sin(2 * Math.PI * (t + 0.1) / 8);
  const actual = potential * (1 + deviation);
  const outputGap = deviation * 100;
  const rising = nextDeviation > deviation;
  let phase;
  if (deviation >= 0.055 && rising) phase = 'Đang mở rộng gần đỉnh';
  else if (outputGap > 0 && rising) phase = 'Mở rộng (sản lượng trên tiềm năng)';
  else if (outputGap > 0 && !rising) phase = 'Suy giảm từ đỉnh';
  else if (outputGap < 0 && !rising) phase = 'Thu hẹp (sản lượng dưới tiềm năng)';
  else phase = 'Phục hồi từ đáy';
  return { year: t, potential, actual, outputGap, deviation, rising, phase };
}

export function calculateAdAs({ adShift = 0, asShift = 0, potentialOutput = 80, demandIntercept = 180, supplyIntercept = 20, demandSlope = 1, supplySlope = 1 }) {
  const ad = Number(adShift), as = Number(asShift);
  if (!Number.isFinite(ad) || !Number.isFinite(as)) throw new RangeError('Cú sốc phải là số hữu hạn.');
  const quantity = Math.max(0, (demandIntercept - supplyIntercept + ad - as) / (demandSlope + supplySlope));
  const price = Math.max(0, demandIntercept - demandSlope * quantity + ad);
  const outputGap = (quantity - potentialOutput) / potentialOutput * 100;
  return {
    quantity, price, potentialOutput, outputGap,
    equilibrium: { quantity, price },
    demandSolve: (q, shift = ad) => Math.max(0, demandIntercept - demandSlope * q + shift),
    supplySolve: (q, shift = as) => Math.max(0, supplyIntercept + supplySlope * q + shift),
    longRunAction: outputGap < -0.5 ? 'Sản lượng dưới tiềm năng: thất nghiệp cao, tiền lương có xu hướng giảm, đường tổng cung ngắn hạn dịch sang phải về lâu dài.' : outputGap > 0.5 ? 'Sản lượng trên tiềm năng: giá và tiền lương có xu hướng tăng, đường tổng cung ngắn hạn dịch sang trái về lâu dài.' : 'Sản lượng gần mức tiềm năng: nền kinh tế ở trạng thái cân bằng dài hạn.',
    state: outputGap < -0.5 ? 'recessionary' : outputGap > 0.5 ? 'inflationary' : 'full-employment'
  };
}

export function calculateFiscalMultiplier({ mpc = 0.8, governmentChange = 20, taxChange = 0, potentialOutput = 100, currentOutput = 95 }) {
  const c = Math.min(0.95, Math.max(0, finiteNonNegative(mpc, 'MPC')));
  const dG = finiteNumber(governmentChange, 'Thay đổi chi tiêu chính phủ');
  const dT = finiteNumber(taxChange, 'Thay đổi thuế ròng');
  if (c >= 1) throw new RangeError('MPC phải nhỏ hơn 1 để số nhân xác định.');
  const spendingMultiplier = 1 / (1 - c);
  const taxMultiplier = -c / (1 - c);
  const changeFromSpending = spendingMultiplier * dG;
  const changeFromTax = taxMultiplier * dT;
  const totalChange = changeFromSpending + changeFromTax;
  return {
    mpc: c, governmentChange: dG, taxChange: dT, spendingMultiplier, taxMultiplier,
    changeFromSpending, changeFromTax, totalChange,
    newOutput: currentOutput + totalChange, outputGapBefore: (currentOutput - potentialOutput) / potentialOutput * 100,
    outputGapAfter: (currentOutput + totalChange - potentialOutput) / potentialOutput * 100
  };
}

export function calculateBudgetPath({ spending = 25, revenue = 22, initialDebt = 60, growthRate = 6, interestRate = 4, years = 10 }) {
  const spend = finiteNonNegative(spending, 'Chi tiêu');
  const rev = finiteNonNegative(revenue, 'Thu ngân sách');
  const debt0 = finiteNonNegative(initialDebt, 'Nợ ban đầu');
  const g = finiteNonNegative(growthRate, 'Tăng trưởng') / 100;
  const r = finiteNonNegative(interestRate, 'Lãi suất') / 100;
  const balance = rev - spend;
  const path = [debt0];
  let debt = debt0;
  for (let i = 1; i <= 10; i += 1) {
    debt = debt * (1 + r) / (1 + g) + (spend - rev);
    path.push(debt);
  }
  const finalDebt = path[Math.min(10, Math.max(0, Math.round(years)))];
  return { spending: spend, revenue: rev, balance, primaryDeficit: spend - rev, initialDebt: debt0, growthRate, interestRate, path, finalDebt, effectiveInterest: r - g };
}

export function calculateMoneyMultiplier({ reserveRatio = 10, initialDeposit = 100 }) {
  const rr = Math.max(1, Math.min(50, finiteNonNegative(reserveRatio, 'Tỷ lệ dự trữ'))) / 100;
  const deposit = finiteNonNegative(initialDeposit, 'Tiền gửi ban đầu');
  const multiplier = 1 / rr;
  const totalDeposits = deposit * multiplier;
  const requiredReserves = totalDeposits * rr;
  const totalLoans = totalDeposits - requiredReserves;
  const newMoney = totalDeposits - deposit;
  const rounds = [];
  let roundDeposit = deposit;
  let cumulative = 0;
  for (let i = 1; i <= 8; i += 1) {
    const loans = roundDeposit * (1 - rr);
    cumulative += roundDeposit;
    rounds.push({ round: i, deposit: roundDeposit, loans, cumulative });
    roundDeposit = loans;
  }
  return { reserveRatio: rr, initialDeposit: deposit, multiplier, totalDeposits, requiredReserves, totalLoans, newMoney, rounds };
}

export function calculateMonetaryPolicy({ policyRate = 6, basePolicyRate = 6, potentialOutput = 80 }) {
  const rate = finiteNonNegative(policyRate, 'Lãi suất điều hành');
  const lendingRate = rate + 3;
  const baseLendingRate = basePolicyRate + 3;
  const investment = Math.max(0, 100 - 6 * lendingRate);
  const baseInvestment = Math.max(0, 100 - 6 * baseLendingRate);
  const consumption = Math.max(0, 70 - 2 * lendingRate);
  const baseConsumption = Math.max(0, 70 - 2 * baseLendingRate);
  const adShift = 1.5 * ((investment - baseInvestment) + (consumption - baseConsumption));
  const result = calculateAdAs({ adShift, asShift: 0, potentialOutput });
  return { policyRate: rate, lendingRate, investment, baseInvestment, consumption, baseConsumption, adShift, ...result };
}

export function calculateGrowth({ initialGdp = 3000, growthRate = 5, years = 20 }) {
  const start = finiteNonNegative(initialGdp, 'GDP ban đầu');
  const rate = finiteNonNegative(growthRate, 'Tăng trưởng') / 100;
  const t = Math.min(60, Math.max(0, Number(years)));
  const finalGdp = start * Math.pow(1 + rate, t);
  const totalGrowth = start > 0 ? (finalGdp / start - 1) * 100 : 0;
  const doublingYearsApprox = rate > 0 ? 70 / (rate * 100) : null;
  const doublingYearsExact = rate > 0 ? Math.log(2) / Math.log(1 + rate) : null;
  const path = [];
  for (let i = 0; i <= 50; i += 1) path.push({ year: i, value: start * Math.pow(1 + rate, i) });
  return { initialGdp: start, growthRate: rate * 100, years: t, finalGdp, totalGrowth, doublingYearsApprox, doublingYearsExact, path };
}

export function calculateExchangeRate({ nominalRate = 24000, domesticPrice = 120, foreignPrice = 110, baseRealRate = 24000 * 110 / 120 }) {
  const e = finiteNonNegative(nominalRate, 'Tỷ giá danh nghĩa');
  const p = finiteNonNegative(domesticPrice, 'Mức giá trong nước');
  const pf = finiteNonNegative(foreignPrice, 'Mức giá nước ngoài');
  if (p === 0) throw new RangeError('Mức giá trong nước phải lớn hơn 0.');
  const realRate = e * pf / p;
  const delta = realRate - baseRealRate;
  const exportsValue = Math.max(0, 60 + 0.002 * delta);
  const importsValue = Math.max(0, 70 - 0.002 * delta);
  const netExports = exportsValue - importsValue;
  return { nominalRate: e, domesticPrice: p, foreignPrice: pf, realRate, baseRealRate, delta, exportsValue, importsValue, netExports, status: netExports > 0.5 ? 'surplus' : netExports < -0.5 ? 'deficit' : 'balanced', currencyStatus: realRate > baseRealRate + 1 ? 'real-depreciation' : realRate < baseRealRate - 1 ? 'real-appreciation' : 'stable' };
}

export function calculateRealInterest({ nominalRate = 9, inflationRate = 5, principal = 100 }) {
  const i = finiteNonNegative(nominalRate, 'Lãi suất danh nghĩa') / 100;
  const pi = finiteNonNegative(inflationRate, 'Lạm phát') / 100;
  const amount = finiteNonNegative(principal, 'Tiền gốc');
  const exact = ((1 + i) / (1 + pi) - 1) * 100;
  const approximate = (i - pi) * 100;
  const nominalFuture = amount * (1 + i);
  const realFuture = nominalFuture / (1 + pi);
  return { nominalRate: i * 100, inflationRate: pi * 100, exact, approximate, nominalFuture, realFuture, realGain: realFuture - amount, baseAmount: amount };
}

export const SIMULATION_CALCULATORS = {
  'ppf': calculatePpf,
  'price-controls': calculatePriceControl,
  'tax-subsidy': calculateTaxSubsidy,
  'surplus': calculateSurplus,
  'elasticity': calculateElasticityScenario,
  'budget-line': calculateBudgetLine,
  'consumer-choice': calculateConsumerChoice,
  'production': calculateProduction,
  'cost-curves': calculateCosts,
  'profit-max': calculateCompetitiveFirm,
  'monopoly': calculateMonopoly,
  'externality': args => args.mode === 'positive' ? calculatePositiveExternality(args) : calculateExternality(args),
  'labor-market': calculateLaborMarket,
  'gdp-components': calculateGdpComponents,
  'gdp-deflator': calculateGdpDeflator,
  'cpi-basket': calculateCpiBasket,
  'unemployment': calculateUnemployment,
  'business-cycle': calculateBusinessCycle,
  'ad-as': calculateAdAs,
  'fiscal-multiplier': calculateFiscalMultiplier,
  'budget-deficit': calculateBudgetPath,
  'money-multiplier': calculateMoneyMultiplier,
  'monetary-policy': calculateMonetaryPolicy,
  'growth': calculateGrowth,
  'exchange-rate': calculateExchangeRate,
  'real-interest': calculateRealInterest,
  'demand-curve': ({ price = 20, demandIntercept = 100, demandSlope = 2 }) => calculateMarket({ demandIntercept, demandSlope, supplyIntercept: 20, supplySlope: 2, price }),
  'supply-curve': ({ price = 20, supplyIntercept = 20, supplySlope = 2 }) => calculateMarket({ demandIntercept: 100, demandSlope: 2, supplyIntercept, supplySlope, price }),
  'shift-curves': ({ price = 20, demandShift = 0, supplyShift = 0 }) => ({ ...calculateMarket({ demandIntercept: 100 + demandShift, demandSlope: 2, supplyIntercept: 20 + supplyShift, supplySlope: 2, price }), equilibrium: calculateEquilibrium({ demandIntercept: 100 + demandShift, demandSlope: 2, supplyIntercept: 20 + supplyShift, supplySlope: 2 }), demandShift, supplyShift }),
  'equilibrium-shift': ({ price = 20, demandShift = 0, supplyShift = 0 }) => ({ ...calculateMarket({ demandIntercept: 100 + demandShift, demandSlope: 2, supplyIntercept: 20 + supplyShift, supplySlope: 2, price }), equilibrium: calculateEquilibrium({ demandIntercept: 100 + demandShift, demandSlope: 2, supplyIntercept: 20 + supplyShift, supplySlope: 2 }), demandShift, supplyShift })
};
