import { useState, useEffect, useCallback } from 'react'
import './App.css'

interface FontGroup {
  category: string;
  fonts: string[];
}

function App() {
  const [text, setText] = useState('The quick brown fox jumps over the lazy dog')
  const [selectedFont, setSelectedFont] = useState('Arial')
  const [fontGroups, setFontGroups] = useState<FontGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [customFontsInput, setCustomFontsInput] = useState('')
  const [showAddFonts, setShowAddFonts] = useState(false)
  const [addFontMessage, setAddFontMessage] = useState<string | null>(null)
  const [showAllFonts, setShowAllFonts] = useState(false)
  const [uploadedFonts, setUploadedFonts] = useState<string[]>([])
  const [markdownEnabled, setMarkdownEnabled] = useState(true)

  // Parse markdown text
  const parseMarkdown = (text: string) => {
    if (!markdownEnabled) return text

    let html = text
    
    // Escape HTML entities first
    html = html.replace(/&/g, '&amp;')
             .replace(/</g, '&lt;')
             .replace(/>/g, '&gt;')
    
    // Bold: **text** or __text__ (must have matching pairs)
    html = html.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>')
    html = html.replace(/__([^_]+?)__/g, '<strong>$1</strong>')
    
    // Italic: *text* or _text_ (but not inside words, must have matching pairs)
    html = html.replace(/(?<!\w)\*([^*\s][^*]*?)\*(?!\w)/g, '<em>$1</em>')
    html = html.replace(/(?<!\w)_([^_\s][^_]*?)_(?!\w)/g, '<em>$1</em>')
    
    // Strikethrough: ~~text~~
    html = html.replace(/~~([^~]+?)~~/g, '<del>$1</del>')
    
    // Code: `text`
    html = html.replace(/`([^`]+?)`/g, '<code>$1</code>')
    
    // Line breaks
    html = html.replace(/\n/g, '<br/>')
    
    return html
  }

  // Load uploaded fonts from localStorage
  const loadUploadedFonts = useCallback((): string[] => {
    const stored = localStorage.getItem('uploadedFonts')
    return stored ? JSON.parse(stored) : []
  }, [])

  // Save uploaded font names to localStorage
  const saveUploadedFonts = (fonts: string[]) => {
    localStorage.setItem('uploadedFonts', JSON.stringify(fonts))
  }

  // Load custom fonts from localStorage
  const loadCustomFonts = useCallback((): string[] => {
    const stored = localStorage.getItem('customFonts')
    return stored ? JSON.parse(stored) : []
  }, [])

  // Save custom fonts to localStorage
  const saveCustomFonts = (fonts: string[]) => {
    localStorage.setItem('customFonts', JSON.stringify(fonts))
  }

  // Detect font category based on name patterns
  const categorizeFont = useCallback((fontName: string): string => {
    const name = fontName.toLowerCase()
    
    // Monospace fonts
    const monoKeywords = ['mono', 'console', 'courier', 'terminal', 'code', 'source code', 'fira code', 'jetbrains', 'cascadia', 'menlo', 'consolas', 'nk_code']
    if (monoKeywords.some(keyword => name.includes(keyword))) {
      return 'Monospace'
    }
    
    // Serif fonts
    const serifKeywords = ['serif', 'times', 'garamond', 'baskerville', 'didot', 'bodoni', 'cambria', 'palatino', 'georgia', 'bookman', 'goudy', 'perpetua', 'rockwell', 'caslon']
    if (serifKeywords.some(keyword => name.includes(keyword)) && !name.includes('sans')) {
      return 'Serif'
    }
    
    // Default to Sans Serif
    return 'Sans Serif'
  }, [])

  // Check if a font is available
  const isFontAvailable = useCallback((fontName: string): boolean => {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')
    if (!context) return false

    const testString = 'mmmmmmmmmmlli'
    const testSize = '72px'
    const baselineFont = 'monospace'

    context.font = testSize + ' ' + baselineFont
    const baselineWidth = context.measureText(testString).width

    context.font = testSize + ' ' + fontName + ', ' + baselineFont
    const testWidth = context.measureText(testString).width

    return testWidth !== baselineWidth
  }, [])

  // Load installed fonts
  const loadAllFonts = useCallback(() => {
    setLoading(true)
    
    // Comprehensive list of common Windows fonts to test
    const fontsToTest = [
      // Sans Serif
      'Arial', 'Arial Black', 'Arial Narrow', 'Arial Rounded MT Bold',
      'Bahnschrift', 'Calibri', 'Calibri Light', 'Candara', 'Century Gothic',
      'Comic Sans MS', 'Consolas', 'Corbel', 'Ebrima', 'Franklin Gothic Medium',
      'Gabriola', 'Gadugi', 'Georgia', 'HoloLens MDL2 Assets', 'Impact',
      'Ink Free', 'Javanese Text', 'Leelawadee UI', 'Lucida Console',
      'Lucida Sans Unicode', 'Malgun Gothic', 'Microsoft Himalaya',
      'Microsoft JhengHei', 'Microsoft New Tai Lue', 'Microsoft PhagsPa',
      'Microsoft Sans Serif', 'Microsoft Tai Le', 'Microsoft YaHei',
      'Microsoft Yi Baiti', 'MingLiU-ExtB', 'Mongolian Baiti', 'MS Gothic',
      'MV Boli', 'Myanmar Text', 'Nirmala UI', 'Palatino Linotype',
      'Segoe MDL2 Assets', 'Segoe Print', 'Segoe Script', 'Segoe UI',
      'Segoe UI Black', 'Segoe UI Emoji', 'Segoe UI Historic',
      'Segoe UI Symbol', 'SimSun', 'Sitka', 'Sylfaen', 'Symbol',
      'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana', 'Webdings',
      'Wingdings', 'Yu Gothic',
      // Serif
      'Baskerville', 'Baskerville Old Face', 'Bodoni MT', 'Book Antiqua',
      'Bookman Old Style', 'Cambria', 'Century', 'Century Schoolbook',
      'Garamond', 'Georgia', 'Goudy Old Style', 'Lucida Bright',
      'MS Reference Sans Serif', 'MS Reference Specialty', 'Palatino',
      'Perpetua', 'Rockwell', 'Times', 'Bookshelf Symbol 7',
      // Monospace
      'Consolas', 'Courier', 'Courier New', 'Lucida Console', 'Monaco',
      'Cascadia Code', 'Cascadia Mono', 'Courier New', 'NSimSun'
    ]

    // Add custom fonts from localStorage
    const customFonts = loadCustomFonts()
    const uploaded = loadUploadedFonts()
    const allFontsToTest = [...new Set([...fontsToTest, ...customFonts, ...uploaded])]

    const availableFonts: string[] = []

    // Test each font
    allFontsToTest.forEach(font => {
      if (isFontAvailable(font)) {
        availableFonts.push(font)
      }
    })

    // Group fonts by category
    const groups: { [key: string]: string[] } = {
      'Sans Serif': [],
      'Serif': [],
      'Monospace': []
    }

    availableFonts
      .sort()
      .forEach(font => {
        const category = categorizeFont(font)
        groups[category].push(font)
      })

    const groupedFonts: FontGroup[] = [
      { category: 'Sans Serif', fonts: groups['Sans Serif'] },
      { category: 'Serif', fonts: groups['Serif'] },
      { category: 'Monospace', fonts: groups['Monospace'] }
    ].filter(group => group.fonts.length > 0)

    if (groupedFonts.length === 0) {
      setError('No fonts detected. Using fallback list.')
      setFontGroups([
        { category: 'Sans Serif', fonts: ['Arial', 'Calibri', 'Segoe UI', 'Tahoma', 'Trebuchet MS', 'Verdana'] },
        { category: 'Serif', fonts: ['Georgia', 'Times New Roman', 'Cambria'] },
        { category: 'Monospace', fonts: ['Consolas', 'Courier New', 'Lucida Console'] }
      ])
    } else {
      setFontGroups(groupedFonts)
      if (groupedFonts[0]?.fonts[0]) {
        setSelectedFont(groupedFonts[0].fonts[0])
      }
    }

    setLoading(false)
  }, [isFontAvailable, categorizeFont, loadCustomFonts])

  // Add custom fonts (bulk)
  const handleAddCustomFonts = () => {
    const newFonts = customFontsInput
      .split(/[\n,]+/)
      .map(font => font.trim())
      .filter(font => font.length > 0)

    if (newFonts.length === 0) {
      setAddFontMessage('Please enter at least one font name')
      return
    }

    // Check which fonts are actually available
    const available: string[] = []
    const notAvailable: string[] = []

    newFonts.forEach(font => {
      if (isFontAvailable(font)) {
        available.push(font)
      } else {
        notAvailable.push(font)
      }
    })

    // Add available fonts to storage
    const existingCustomFonts = loadCustomFonts()
    const allCustomFonts = [...new Set([...existingCustomFonts, ...available])]
    
    saveCustomFonts(allCustomFonts)
    setCustomFontsInput('')
    
    // Show feedback message
    let message = ''
    if (available.length > 0) {
      message += `✓ Added ${available.length} font${available.length > 1 ? 's' : ''}: ${available.join(', ')}`
    }
    if (notAvailable.length > 0) {
      message += (available.length > 0 ? '\n' : '') + `✗ Not found (${notAvailable.length}): ${notAvailable.join(', ')}`
    }
    
    setAddFontMessage(message)
    
    // Clear message after 5 seconds
    setTimeout(() => setAddFontMessage(null), 5000)
    
    loadAllFonts()
  }

  // Clear custom fonts
  const handleClearCustomFonts = () => {
    if (confirm('Remove all custom fonts from storage?')) {
      localStorage.removeItem('customFonts')
      loadAllFonts()
    }
  }

  // Get all available font names in a copyable format
  const getAllAvailableFonts = () => {
    return fontGroups.flatMap(group => group.fonts).sort().join(', ')
  }

  const handleCopyAllFonts = () => {
    const allFonts = getAllAvailableFonts()
    navigator.clipboard.writeText(allFonts)
    setAddFontMessage('✓ Copied all ' + fontGroups.reduce((acc, group) => acc + group.fonts.length, 0) + ' detected font names to clipboard!')
    setTimeout(() => setAddFontMessage(null), 3000)
  }

  // Handle font file upload
  const handleFontFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    const successfulFonts: string[] = []
    const failedFonts: string[] = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const fileName = file.name.replace(/\.(ttf|otf|woff|woff2)$/i, '')
      
      try {
        const arrayBuffer = await file.arrayBuffer()
        const fontFace = new FontFace(fileName, arrayBuffer)
        await fontFace.load()
        document.fonts.add(fontFace)
        
        successfulFonts.push(fileName)
        
        // Save to uploaded fonts list
        const uploaded = loadUploadedFonts()
        const allUploaded = [...new Set([...uploaded, fileName])]
        saveUploadedFonts(allUploaded)
        setUploadedFonts(allUploaded)
      } catch (error) {
        console.error(`Failed to load font ${fileName}:`, error)
        failedFonts.push(fileName)
      }
    }

    // Show feedback
    let message = ''
    if (successfulFonts.length > 0) {
      message += `✓ Uploaded ${successfulFonts.length} font${successfulFonts.length > 1 ? 's' : ''}: ${successfulFonts.join(', ')}`
    }
    if (failedFonts.length > 0) {
      message += (successfulFonts.length > 0 ? '\n' : '') + `✗ Failed (${failedFonts.length}): ${failedFonts.join(', ')}`
    }
    
    setAddFontMessage(message)
    setTimeout(() => setAddFontMessage(null), 5000)
    
    // Reload fonts to include uploaded ones
    loadAllFonts()
    
    // Reset file input
    event.target.value = ''
  }

  // Clear uploaded fonts
  const handleClearUploadedFonts = () => {
    if (confirm('Remove all uploaded fonts?')) {
      const uploaded = loadUploadedFonts()
      uploaded.forEach(fontName => {
        // Remove from document.fonts
        const fontsToDelete: FontFace[] = []
        document.fonts.forEach(font => {
          if (font.family === fontName) {
            fontsToDelete.push(font)
          }
        })
        fontsToDelete.forEach(font => document.fonts.delete(font))
      })
      
      localStorage.removeItem('uploadedFonts')
      setUploadedFonts([])
      loadAllFonts()
    }
  }

  useEffect(() => {
    loadAllFonts()
  }, [loadAllFonts])

  return (
    <div className="app">
      <div className="container">
        <h1 className="title">Font Visualizer</h1>
        
        {error && (
          <div className="error-message">
            {error}
            <button 
              className="permission-btn"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        )}
        
        <div className="control-panel">
          <div className="control-row">
            <select 
              className="font-selector"
              value={selectedFont}
              onChange={(e) => setSelectedFont(e.target.value)}
              disabled={loading}
            >
              {loading ? (
                <option>Loading fonts...</option>
              ) : (
                fontGroups.map((group) => (
                  <optgroup key={group.category} label={group.category}>
                    {group.fonts.map((font) => (
                      <option 
                        key={font} 
                        value={font}
                        style={{ fontFamily: font }}
                      >
                        {font}
                      </option>
                    ))}
                  </optgroup>
                ))
              )}
            </select>
            
            <button 
              className="add-font-btn"
              onClick={() => setShowAddFonts(!showAddFonts)}
              title="Add custom fonts"
            >
              {showAddFonts ? '✕' : '+'}
            </button>
          </div>

          {showAddFonts && (
            <div className="add-fonts-panel">
              
              <div className="upload-section">
                <label className="upload-label">
                  Upload Font Files (.ttf, .otf, .woff, .woff2)
                  <input
                    type="file"
                    accept=".ttf,.otf,.woff,.woff2"
                    multiple
                    onChange={handleFontFileUpload}
                    className="file-input"
                  />
                </label>
                {uploadedFonts.length > 0 && (
                  <div className="uploaded-fonts-info">
                    {uploadedFonts.length} font{uploadedFonts.length > 1 ? 's' : ''} uploaded: {uploadedFonts.join(', ')}
                  </div>
                )}
              </div>
              
              <div className="add-fonts-actions" style={{marginBottom: 'var(--spacing-md)'}}>
                <button onClick={handleCopyAllFonts} className="save-fonts-btn">
                  Copy All Detected
                </button>
                <button onClick={() => setShowAllFonts(!showAllFonts)} className="save-fonts-btn">
                  {showAllFonts ? 'Hide' : 'Show'} All
                </button>
                {uploadedFonts.length > 0 && (
                  <button onClick={handleClearUploadedFonts} className="clear-fonts-btn">
                    Clear Uploaded
                  </button>
                )}
              </div>

              {showAllFonts && (
                <div className="all-fonts-display">
                  <div className="fonts-count">
                    {fontGroups.reduce((acc, group) => acc + group.fonts.length, 0)} fonts detected on your system:
                  </div>
                  <textarea
                    className="custom-fonts-input"
                    value={getAllAvailableFonts()}
                    readOnly
                    rows={8}
                    style={{fontFamily: 'Consolas, monospace', fontSize: '0.85rem'}}
                  />
                </div>
              )}

              <textarea
                className="custom-fonts-input"
                value={customFontsInput}
                onChange={(e) => setCustomFontsInput(e.target.value)}
                placeholder="Enter font family names (one per line or comma-separated)&#10;Example:&#10;Arial&#10;Times New Roman, Georgia, Verdana&#10;&#10;Tip: Click 'Show All Fonts' above to see detected names"
                rows={5}
              />
              {addFontMessage && (
                <div className="font-message">
                  {addFontMessage.split('\n').map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              )}
              <div className="add-fonts-actions">
                <button onClick={handleAddCustomFonts} className="save-fonts-btn">
                  Add Fonts
                </button>
                <button onClick={handleClearCustomFonts} className="clear-fonts-btn">
                  Clear All Custom
                </button>
              </div>
              <div className="fonts-info-text">
                Custom fonts stored: {loadCustomFonts().length}
              </div>
            </div>
          )}
        </div>

        <div className="text-input-container">
          <textarea
            className="text-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type something to visualize...&#10;&#10;Markdown supported:&#10;**bold** *italic* ~~strikethrough~~ `code`"
            rows={3}
          />
          <label className="markdown-toggle">
            <input
              type="checkbox"
              checked={markdownEnabled}
              onChange={(e) => setMarkdownEnabled(e.target.checked)}
            />
            <span>Enable Markdown</span>
          </label>
        </div>

        <div 
          className="preview-area"
          style={{ fontFamily: selectedFont }}
          dangerouslySetInnerHTML={{ __html: parseMarkdown(text) }}
        />

        <div className="font-info">
          Current font: <span className="font-name">{selectedFont}</span>
          {!loading && fontGroups.length > 0 && (
            <span className="font-count"> • {fontGroups.reduce((acc, group) => acc + group.fonts.length, 0)} fonts available</span>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
