(() => {
  const panel = document.querySelector('#fees')
  const category = panel.querySelector('select')
  const search = panel.querySelector('input')
  const list = panel.querySelector('.feeList')
  const rows = [...list.querySelectorAll('tbody tr')]
  const normalize = value => value.toLowerCase().replace(/[\s/]/g, '')
  const groups = new Set(rows.map(row => row.cells[0].textContent))
  for (const group of groups) category.add(new Option(group, group))

  function filterFees() {
    const term = normalize(search.value)
    let count = 0
    for (const row of rows) {
      const group = row.cells[0].textContent
      row.hidden = (category.value !== '' && category.value !== group) ||
        !normalize(row.textContent).includes(term)
      if (!row.hidden) count++
    }
    panel.querySelector('[aria-live]').textContent = count
      ? count + '개 항목' : '일치하는 항목이 없습니다. 분류나 검색어를 변경해 주세요.'
    list.hidden = !count
    list.scrollTop = 0
  }
  category.onchange = search.oninput = filterFees
  panel.querySelector('button').onclick = () => {
    category.value = search.value = ''
    filterFees()
    search.focus()
  }
  filterFees()
})()
