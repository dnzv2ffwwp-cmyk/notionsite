(() => {
  const panel = document.querySelector('#fees')
  const categories = [...panel.querySelectorAll('.feeCategories select')]
  const search = panel.querySelector('input')
  const list = panel.querySelector('.feeList')
  const rows = [...list.querySelectorAll('tbody tr')]
  const normalize = value => value.toLowerCase().replace(/[\s/]/g, '')
  function matches(row, depth) {
    return categories.every((select, i) =>
      i >= depth || !select.value || select.value === row.cells[i].textContent)
  }

  function refreshCategories(start) {
    for (let i = start; i < categories.length; i++) {
      const select = categories[i]
      select.options.length = 1
      select.value = ''
      const values = new Set(rows.filter(row => matches(row, i))
        .map(row => row.cells[i].textContent))
      values.delete('-')
      for (const value of values) select.add(new Option(value, value))
      select.disabled = !values.size
      if (i === 2) select.options[0].textContent = values.size ? '전체 소분류' : '소분류 없음'
    }
  }

  function filterFees() {
    const term = normalize(search.value)
    let count = 0
    for (const row of rows) {
      row.hidden = !matches(row, categories.length) ||
        !normalize(row.textContent).includes(term)
      if (!row.hidden) count++
    }
    panel.querySelector('[aria-live]').textContent = count
      ? count + '개 항목' : '일치하는 항목이 없습니다. 분류나 검색어를 변경해 주세요.'
    list.hidden = !count
    list.scrollTop = 0
  }
  categories.forEach((select, i) => {
    select.onchange = () => {
      refreshCategories(i + 1)
      filterFees()
    }
  })
  search.oninput = filterFees
  panel.querySelector('button').onclick = () => {
    search.value = ''
    refreshCategories(0)
    filterFees()
    search.focus()
  }
  refreshCategories(0)
  filterFees()
})()
