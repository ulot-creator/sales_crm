'use client'

import { useState } from 'react'
import Papa from 'papaparse'
import { Button } from '@/components/ui/button'
import { importLeads } from '@/app/actions/leads'
import { toast } from 'sonner'
import { UploadCloud, File, X } from 'lucide-react'

export default function CSVImporter({ onComplete }: { onComplete: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [isImporting, setIsImporting] = useState(false)
  const [preview, setPreview] = useState<any[]>([])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0]
      setFile(selectedFile)

      // Preview parsing
      Papa.parse(selectedFile, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          setPreview(results.data.slice(0, 3))
        }
      })
    }
  }

  const handleImport = async () => {
    if (!file) return

    setIsImporting(true)
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const res = await importLeads(results.data)
        setIsImporting(false)
        if (res.error) {
          toast.error(res.error)
        } else {
          toast.success(`Successfully imported ${res.count} leads`)
          onComplete()
        }
      },
      error: (err) => {
        setIsImporting(false)
        toast.error('Error parsing CSV file')
        console.error(err)
      }
    })
  }

  return (
    <div className="space-y-4">
      {!file ? (
        <div className="flex items-center justify-center w-full">
          <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-40 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <UploadCloud className="w-10 h-10 mb-3 text-gray-400" />
              <p className="mb-2 text-sm text-gray-500 dark:text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">CSV file containing leads (name, email, phone)</p>
            </div>
            <input id="dropzone-file" type="file" accept=".csv" className="hidden" onChange={handleFileChange} />
          </label>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-100 dark:border-indigo-800">
            <div className="flex items-center gap-3">
              <File className="w-6 h-6 text-indigo-500" />
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{file.name}</p>
                <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(2)} KB</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => { setFile(null); setPreview([]) }}>
              <X className="w-4 h-4 text-gray-500" />
            </Button>
          </div>
          
          {preview.length > 0 && (
            <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded-md border border-gray-200 dark:border-gray-800 text-xs">
              <p className="font-medium mb-2 text-gray-700 dark:text-gray-300">Preview (First 3 rows):</p>
              <pre className="overflow-x-auto text-gray-600 dark:text-gray-400">
                {JSON.stringify(preview, null, 2)}
              </pre>
              <p className="text-indigo-600 mt-2">Ensure your CSV headers include 'name' or 'full_name'.</p>
            </div>
          )}

          <Button 
            className="w-full" 
            onClick={handleImport} 
            disabled={isImporting}
          >
            {isImporting ? 'Importing...' : 'Start Import'}
          </Button>
        </div>
      )}
    </div>
  )
}
