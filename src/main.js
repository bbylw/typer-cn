// --- Scroll Reveal ---
const revealEls = document.querySelectorAll('.reveal')
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in')
        io.unobserve(e.target)
      }
    })
  },
  { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
)
revealEls.forEach((el) => io.observe(el))

// --- Spotlight on bento cards ---
document.querySelectorAll('[data-spotlight]').forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect()
    card.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`)
    card.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`)
  })
})

// --- Hero Terminal Typing Animation ---
const heroLines = [
  { type: 'comment', text: '// 创建你的第一个 Typer 程序' },
  { type: 'cmd', text: '$ cat main.py' },
  { type: 'code', text: 'import typer' },
  { type: 'code', text: '' },
  { type: 'code', text: 'def main(name: str):' },
  { type: 'code', text: '    print(f"Hello {name}")' },
  { type: 'code', text: '' },
  { type: 'code', text: 'if __name__ == "__main__":' },
  { type: 'code', text: '    typer.run(main)' },
  { type: 'blank', text: '' },
  { type: 'cmd', text: '$ uv run python main.py Camila' },
  { type: 'success', text: 'Hello Camila' },
  { type: 'comment', text: '// 自动获得 --help 和补全 🎉' },
]

const heroTerm = document.getElementById('heroTerm')
let heroIdx = 0
let heroCharIdx = 0
let currentLineDiv = null
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const escapeHTML = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function getLineHTML(line) {
  switch (line.type) {
    case 'comment':
      return `<span class="term-comment">${escapeHTML(line.text)}</span>`
    case 'cmd': {
      const parts = line.text.split(' ')
      return `<span class="term-prompt">${parts[0]}</span> <span class="term-cmd">${escapeHTML(parts.slice(1).join(' '))}</span>`
    }
    case 'code':
      return `<span class="term-dim">${escapeHTML(line.text)}</span>`
    case 'success':
      return `<span class="term-success">${escapeHTML(line.text)}</span>`
    case 'blank':
      return '&nbsp;'
    default:
      return escapeHTML(line.text)
  }
}

function typeNext() {
  if (heroIdx >= heroLines.length) {
    // Add blinking cursor at end
    const cursorDiv = document.createElement('div')
    cursorDiv.innerHTML = '<span class="term-prompt">$</span> <span class="cursor-blink"></span>'
    heroTerm.appendChild(cursorDiv)
    return
  }

  const line = heroLines[heroIdx]

  if (heroCharIdx === 0) {
    currentLineDiv = document.createElement('div')
    currentLineDiv.style.minHeight = '1.7em'
    heroTerm.appendChild(currentLineDiv)
  }

  if (prefersReduced || line.type === 'blank') {
    currentLineDiv.innerHTML = getLineHTML(line)
    heroIdx++
    heroCharIdx = 0
    setTimeout(typeNext, 100)
    return
  }

  if (line.type === 'comment' || line.type === 'success') {
    currentLineDiv.innerHTML = getLineHTML(line)
    heroIdx++
    heroCharIdx = 0
    setTimeout(typeNext, 400)
  } else {
    // Type out the text progressively
    const plainText = line.text
    heroCharIdx++
    const partial = plainText.substring(0, heroCharIdx)

    if (line.type === 'cmd') {
      const parts = partial.split(' ')
      currentLineDiv.innerHTML = `<span class="term-prompt">${parts[0]}</span> <span class="term-cmd">${escapeHTML(parts.slice(1).join(' '))}</span>`
    } else {
      currentLineDiv.innerHTML = `<span class="term-dim">${escapeHTML(partial)}</span>`
    }

    if (heroCharIdx >= plainText.length) {
      heroIdx++
      heroCharIdx = 0
      setTimeout(typeNext, line.type === 'cmd' ? 300 : 80)
    } else {
      setTimeout(typeNext, 25)
    }
  }
}

// Start typing after a short delay
if (prefersReduced) {
  heroLines.forEach((line) => {
    const div = document.createElement('div')
    div.innerHTML = getLineHTML(line)
    heroTerm.appendChild(div)
  })
} else {
  setTimeout(typeNext, 600)
}
