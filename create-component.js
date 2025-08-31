import fs from 'fs'
import path from 'path'
import readline from 'readline'

const COMPONENTS_DIR = 'src/components'
const STORIES_DIR = 'src/stories'

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
})

function toPascalCase(str) {
  return str
    .split(/[-_\s]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join('')
}

function toKebabCase(str) {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase()
}

// create directory if it doesn't exist
function createDir(p) {
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true })
}

// create file if it doesn't exist
function write(p, c) {
  if (!fs.existsSync(p)) fs.writeFileSync(p, c)
}

function generateFileFromTemplate(templatePath, destPath, replacements) {
  fs.readFile(templatePath, 'utf8', (err, data) => {
    if (err) {
      return console.log(err)
    }
    let result = data
    for (const key in replacements) {
      const regex = new RegExp(`{{${key}}}`, 'g')
      result = result.replace(regex, replacements[key])
    }
    write(destPath, result)
  })
}

function generate(name) {
  console.log('Kohere Component Creation Started...\n')

  const kebab = toKebabCase(name)
  const pascal = toPascalCase(name)
  const dir = path.join(COMPONENTS_DIR, kebab)

  if (fs.existsSync(dir)) {
    console.log(`Component ${pascal} already exists.`)
    return
  }

  createDir(dir)
  createDir(path.join(dir, 'theme'))
  createDir(path.join(dir, 'variants'))

  const replacements = {
    pascal,
    kebab,
  }

  generateFileFromTemplate(
    'templates/component/interface.ts.template',
    path.join(dir, 'interface.ts'),
    replacements,
  )

  generateFileFromTemplate(
    'templates/component/theme/interface.ts.template',
    path.join(dir, 'theme', 'interface.ts'),
    replacements,
  )

  generateFileFromTemplate(
    'templates/component/theme/kohere.ts.template',
    path.join(dir, 'theme', 'kohere.ts'),
    replacements,
  )

  generateFileFromTemplate(
    'templates/component/theme/index.ts.template',
    path.join(dir, 'theme', 'index.ts'),
    replacements,
  )

  generateFileFromTemplate(
    'templates/component/variants/variant-one.tsx.template',
    path.join(dir, 'variants', 'variant-one.tsx'),
    replacements,
  )

  generateFileFromTemplate(
    'templates/component/variants/variant-two.tsx.template',
    path.join(dir, 'variants', 'variant-two.tsx'),
    replacements,
  )

  generateFileFromTemplate(
    'templates/component/index.tsx.template',
    path.join(dir, 'index.tsx'),
    replacements,
  )

  // storybook file
  createDir(path.join(STORIES_DIR, kebab))
  generateFileFromTemplate(
    'templates/component/story.ts.template',
    path.join(STORIES_DIR, kebab, `${kebab}.stories.tsx`),
    replacements
  );

  console.log(`==> Kohere Component Created Successfully!`)
  console.log(`==> Component: ${kebab}/`)
  console.log(`==> Files created:`)
  console.log(`   • interface.ts`)
  console.log(`   • index.tsx`)
  console.log(`   • theme/interface.ts`)
  console.log(`   • theme/index.ts`)
  console.log(`   • theme/kohere.ts`)
  console.log(`   • variants/variant-one.tsx`)
  console.log(`   • variants/variant-two.tsx`)
  console.log(`   • stories/${kebab}.stories.tsx`)
}

console.log('Kohere Component Generator')
console.log('================================\n')

rl.question('Component name: ', (n) => {
  if (!n.trim()) {
    console.log('Component name is required')
    return rl.close()
  }
  generate(n.trim())
  rl.close()
})