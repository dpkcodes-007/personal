/**
 * memoryData.js
 * Central configuration for the "Our Memories" scrapbook.
 *
 * HOW TO ADD YOUR REAL PHOTOGRAPHS:
 * 1. Place your image files (.jpg, .jpeg, .png, or .webp) inside:
 *      src/assets/images/memories/
 *    using filenames like memory-01.jpg, memory-02.jpg, etc.
 * 2. Vite automatically loads any matching image from that folder.
 * 3. Add or edit each entry's `caption` and `alt` below.
 *
 * Example optional captions (uncomment or customize for your real photos):
 *   "One of my favourite moments."
 *   "A memory I'll always keep."
 *   "Little moments, big happiness."
 */

const memoryModules = import.meta.glob(
  '../../assets/images/memories/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true, import: 'default' }
)

function resolveMemoryImage(filename) {
  const matchKey = Object.keys(memoryModules).find((path) =>
    path.toLowerCase().endsWith(`/${filename.toLowerCase()}`)
  )
  return matchKey ? memoryModules[matchKey] : null
}

export const MEMORY_ITEMS = [
  {
    id: 'memory-01',
    filename: 'memory-01.jpg',
    src: resolveMemoryImage('memory-01.jpg'),
    alt: 'Memory photograph 1',
    caption: '',
    size: 'standard',
    aspect: 'portrait',
    rotate: -1.8,
  },
  {
    id: 'memory-02',
    filename: 'memory-02.jpg',
    src: resolveMemoryImage('memory-02.jpg'),
    alt: 'Memory photograph 2',
    caption: '',
    size: 'tall',
    aspect: 'portrait',
    rotate: 2.1,
  },
  {
    id: 'memory-03',
    filename: 'memory-03.jpg',
    src: resolveMemoryImage('memory-03.jpg'),
    alt: 'Memory photograph 3',
    caption: '',
    size: 'standard',
    aspect: 'portrait',
    rotate: -1.4,
  },
  {
    id: 'memory-04',
    filename: 'memory-04.jpg',
    src: resolveMemoryImage('memory-04.jpg'),
    alt: 'Memory photograph 4',
    caption: '',
    size: 'standard',
    aspect: 'portrait',
    rotate: 1.7,
  },
  {
    id: 'memory-05',
    filename: 'memory-05.jpg',
    src: resolveMemoryImage('memory-05.jpg'),
    alt: 'Memory photograph 5',
    caption: '',
    size: 'featured',
    aspect: 'landscape',
    rotate: -1.5,
  },
  {
    id: 'memory-06',
    filename: 'memory-06.jpg',
    src: resolveMemoryImage('memory-06.jpg'),
    alt: 'Memory photograph 6',
    caption: '',
    size: 'standard',
    aspect: 'portrait',
    rotate: 1.4,
  },
  {
    id: 'memory-07',
    filename: 'memory-07.jpg',
    src: resolveMemoryImage('memory-07.jpg'),
    alt: 'Memory photograph 7',
    caption: '',
    size: 'standard',
    aspect: 'portrait',
    rotate: -1.2,
  },
]
