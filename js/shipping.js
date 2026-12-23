(() => {
  const sizes = ['극소형','소형','중형','대형 1','대형 2','특대형']
  const regular = [3850,4150,5000,6400,7900,11900]
  const high = [3850,4150,4375,5675,6975,8475]
  // 각 구간의 시작 금액(포함), 사이즈 순서별 입출고·배송 합계
  const bands = [
    [0,     [2150,3250,3950,4325,6450,7950]],
    [5000,  [2150,3275,3950,4475,6600,8100]],
    [10000, [2950,3275,3950,4475,6600,8100]],
    [15000, [2950,3325,3950,4475,6600,8100]],
    [20000, [2950,3325,3950,4475,6600,8100]],
    [30000, [3550,3550,3950,5300,6600,8100]],
    [40000, [3850,3900,4375,5300,6600,8100]],
    [50000, high], [60000, high], [80000, high], [100000, high]
  ]
  const won = n => n.toLocaleString('ko-KR') + '원'
  const panel = document.querySelector('#shipping')
  const input = panel.querySelector('textarea')
  const output = panel.querySelector('[aria-live]')
  const body = panel.querySelector('tbody')
  panel.querySelector('thead').innerHTML = '<tr><th>판매가</th>' +
    sizes.map(size => '<th>' + size + '</th>').join('') + '</tr>'
  body.innerHTML = bands.map(([start, rates], i) => {
    const end = bands[i + 1]?.[0]
    const label = [start && won(start)+' 이상', end && won(end)+' 미만'].filter(Boolean).join('<br>')
    const cells = rates.map((cost, j) => cost === regular[j]
      ? '<td>' + won(cost) + '</td>'
      : '<td><del>' + won(regular[j]) + '</del><strong>' + won(cost) + '</strong></td>')
    return '<tr><th scope="row">' + label + '</th>' + cells.join('') + '</tr>'
  }).join('')

  function lookup(line) {
    const match = line.match(/^(\d{1,3}(?:,\d{3})+|\d+)원?\s+(.+)$/)
    if (!match) return null
    const price = Number(match[1].replace(/,/g, ''))
    const index = sizes.findIndex(size => size.replace(' ', '') === match[2].replace(/\s/g, ''))
    if (index < 0 || price <= 0 || !Number.isSafeInteger(price)) return null
    const [, rates] = bands.findLast(([start]) => price >= start)
    return rates[index]
  }

  input.oninput = () => {
    const lines = input.value.split('\n').map(line => line.trim()).filter(Boolean)
    const costs = lines.map(lookup)
    const count = costs.filter(Boolean).length
    const total = costs.reduce((sum, cost) => sum + (cost ?? 0), 0)
    const summary = '조회 성공 ' + count + '/' + lines.length + '건 · 성공 항목 합계 ' + won(total)
    output.textContent = lines.length ? [summary, ...lines.map((line, i) =>
      line + ' → ' + (costs[i] ? won(costs[i]) : '판매가와 사이즈를 확인하세요'))].join('\n') : ''
  }
  panel.querySelector('button').onclick = () => {
    input.value = ''
    input.oninput()
    input.focus()
  }
})()
