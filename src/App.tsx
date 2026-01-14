import { useState, useMemo, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Key, 
  FilmStrip, 
  ListChecks, 
  Play, 
  CloudArrowDown, 
  CheckCircle, 
  Warning, 
  Eye, 
  EyeSlash,
  XCircle,
  Clock,
  CircleNotch,
  DownloadSimple,
  ClockCounterClockwise,
  MagnifyingGlass,
  Trash,
  VideoCamera,
  Pause,
  Upload
} from '@phosphor-icons/react'
import { toast } from 'sonner'
import { useKV } from '@github/spark/hooks'

type VideoStatus = 'queued' | 'processing' | 'completed' | 'error'

interface VideoJob {
  id: string
  prompt: string
  status: VideoStatus
  progress?: number
  thumbnail?: string
  videoUrl?: string
  completedAt?: number
}

interface HistoryItem {
  id: string
  prompt: string
  thumbnail: string
  videoUrl: string
  timestamp: number
  settings: {
    aspectRatio: string
    style: string
    duration: string
    upscaling: boolean
  }
}

function App() {
  const [token, setToken] = useState('')
  const [showToken, setShowToken] = useState(false)
  const [tokenSaved, setTokenSaved] = useState(false)
  
  const [prompts, setPrompts] = useState('')
  const [aspectRatio, setAspectRatio] = useState('16:9')
  const [style, setStyle] = useState('cinematic')
  const [duration, setDuration] = useState('5')
  const [upscaling, setUpscaling] = useState(true)
  const [delay, setDelay] = useState('20')
  const [concurrentBatches, setConcurrentBatches] = useState('1')
  
  const [isProcessing, setIsProcessing] = useState(false)
  const [videoJobs, setVideoJobs] = useState<VideoJob[]>([])
  const [verifyDialogOpen, setVerifyDialogOpen] = useState(false)
  const [previewVideo, setPreviewVideo] = useState<VideoJob | HistoryItem | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('generate')

  const [history, setHistory] = useKV<HistoryItem[]>('video-history', [])

  useEffect(() => {
    const savedToken = localStorage.getItem('veo3_token')
    if (savedToken) {
      setToken(savedToken)
      setTokenSaved(true)
    }
  }, [])

  const promptList = useMemo(() => {
    return prompts
      .split('\n')
      .map(p => p.trim())
      .filter(p => p.length > 0)
  }, [prompts])

  const batchGroups = useMemo(() => {
    const concurrent = parseInt(concurrentBatches) || 1
    const groups: string[][] = []
    for (let i = 0; i < promptList.length; i += concurrent) {
      groups.push(promptList.slice(i, i + concurrent))
    }
    return groups
  }, [promptList, concurrentBatches])

  const filteredHistory = useMemo(() => {
    if (!searchQuery.trim()) return history || []
    const query = searchQuery.toLowerCase()
    return (history || []).filter(item => 
      item.prompt.toLowerCase().includes(query) ||
      item.settings.style.toLowerCase().includes(query) ||
      item.settings.aspectRatio.includes(query)
    )
  }, [history, searchQuery])

  const generateThumbnail = (jobId: string): string => {
    const canvas = document.createElement('canvas')
    canvas.width = 320
    canvas.height = 180
    const ctx = canvas.getContext('2d')
    if (ctx) {
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
      const hue = Math.abs(jobId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)) % 360
      gradient.addColorStop(0, `hsl(${hue}, 70%, 50%)`)
      gradient.addColorStop(1, `hsl(${(hue + 60) % 360}, 70%, 30%)`)
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.font = 'bold 48px monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('▶', canvas.width / 2, canvas.height / 2)
    }
    return canvas.toDataURL()
  }

  const generateVideoUrl = (jobId: string): string => {
    return `data:video/mp4;base64,mock-video-${jobId}`
  }

  const handleSaveToken = () => {
    if (token.trim()) {
      localStorage.setItem('veo3_token', token.trim())
      setTokenSaved(true)
      toast.success('Token saved successfully')
    } else {
      toast.error('Please enter a valid token')
    }
  }

  const handleClearToken = () => {
    localStorage.removeItem('veo3_token')
    setToken('')
    setTokenSaved(false)
    toast.success('Token cleared')
  }

  const simulateVideoGeneration = async (prompt: string, jobId: string) => {
    return new Promise<void>((resolve) => {
      let progress = 0
      const interval = setInterval(() => {
        progress += 10
        setVideoJobs(prev => 
          prev.map(job => {
            if (job.id === jobId) {
              if (progress >= 100) {
                const thumbnail = generateThumbnail(jobId)
                const videoUrl = generateVideoUrl(jobId)
                return { 
                  ...job, 
                  progress, 
                  status: 'completed' as VideoStatus,
                  thumbnail,
                  videoUrl,
                  completedAt: Date.now()
                }
              }
              return { ...job, progress, status: 'processing' as VideoStatus }
            }
            return job
          })
        )
        
        if (progress >= 100) {
          clearInterval(interval)
          resolve()
        }
      }, 500)
    })
  }

  const handleStartGeneration = async () => {
    if (!token.trim()) {
      toast.error('Please save your API token first')
      return
    }

    if (promptList.length === 0) {
      toast.error('Please enter at least one prompt')
      return
    }

    setVerifyDialogOpen(false)
    setIsProcessing(true)
    setActiveTab('generate')

    const jobs: VideoJob[] = promptList.map((prompt, index) => ({
      id: `job-${Date.now()}-${index}`,
      prompt,
      status: 'queued' as VideoStatus,
      progress: 0
    }))

    setVideoJobs(jobs)

    const concurrent = parseInt(concurrentBatches) || 1
    
    for (let i = 0; i < jobs.length; i += concurrent) {
      const batch = jobs.slice(i, i + concurrent)
      
      await Promise.all(
        batch.map(job => {
          setVideoJobs(prev => 
            prev.map(j => j.id === job.id ? { ...j, status: 'processing' } : j)
          )
          return simulateVideoGeneration(job.prompt, job.id)
        })
      )

      if (i + concurrent < jobs.length) {
        const delayMs = parseInt(delay) * 1000
        await new Promise(resolve => setTimeout(resolve, delayMs))
      }
    }

    const completedJobs = jobs.map(job => {
      const thumbnail = generateThumbnail(job.id)
      const videoUrl = generateVideoUrl(job.id)
      return {
        id: job.id,
        prompt: job.prompt,
        thumbnail,
        videoUrl,
        timestamp: Date.now(),
        settings: {
          aspectRatio,
          style,
          duration,
          upscaling
        }
      }
    })

    setHistory((currentHistory) => [...completedJobs, ...(currentHistory || [])])

    setIsProcessing(false)
    toast.success('All videos generated successfully!')
  }

  const handleReplaySettings = (item: HistoryItem) => {
    setAspectRatio(item.settings.aspectRatio)
    setStyle(item.settings.style)
    setDuration(item.settings.duration)
    setUpscaling(item.settings.upscaling)
    setPrompts(item.prompt)
    setActiveTab('generate')
    toast.success('Settings loaded from history')
  }

  const handleDeleteHistoryItem = (itemId: string) => {
    setHistory((currentHistory) => (currentHistory || []).filter(item => item.id !== itemId))
    toast.success('Video removed from history')
  }

  const handleClearHistory = () => {
    setHistory([])
    toast.success('History cleared')
  }

  const handleImportPrompts = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.name.endsWith('.txt')) {
      toast.error('Please select a .txt file')
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      if (content) {
        const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0)
        if (lines.length === 0) {
          toast.error('No valid prompts found in file')
          return
        }
        setPrompts(content)
        toast.success(`Imported ${lines.length} prompt${lines.length !== 1 ? 's' : ''} from file`)
      }
    }
    reader.onerror = () => {
      toast.error('Failed to read file')
    }
    reader.readAsText(file)
    
    event.target.value = ''
  }

  const completedJobs = videoJobs.filter(j => j.status === 'completed').length
  const totalJobs = videoJobs.length
  const overallProgress = totalJobs > 0 ? (completedJobs / totalJobs) * 100 : 0

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight uppercase">
              AUTOVEO3 VIDEO GENERATOR
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Batch video generation powered by AI Veo 3
            </p>
          </div>
          {tokenSaved && (
            <Badge variant="outline" className="gap-2">
              <CheckCircle className="text-success" weight="fill" />
              TOKEN ACTIVE
            </Badge>
          )}
        </header>

        <Separator />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="generate" className="gap-2">
              <FilmStrip size={18} />
              GENERATE
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <ClockCounterClockwise size={18} />
              HISTORY ({history?.length || 0})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="generate" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg uppercase tracking-wide">
                      <Key />
                      API TOKEN
                    </CardTitle>
                    <CardDescription>
                      Store your Veo 3 API token (currently saved to localStorage)
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <Input
                          type={showToken ? 'text' : 'password'}
                          placeholder="Enter your API token..."
                          value={token}
                          onChange={(e) => setToken(e.target.value)}
                          className="font-mono"
                        />
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setShowToken(!showToken)}
                      >
                        {showToken ? <EyeSlash /> : <Eye />}
                      </Button>
                      <Button onClick={handleSaveToken}>
                        Save Token
                      </Button>
                      {tokenSaved && (
                        <Button variant="destructive" onClick={handleClearToken}>
                          Clear
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg uppercase tracking-wide">
                      <FilmStrip />
                      BATCH PROMPTS
                    </CardTitle>
                    <CardDescription>
                      Enter video prompts (one per line). Each line will generate a separate video.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Textarea
                      placeholder="SCENE 1: The Armory Bench. RATIO: 16:9 STYLE: Cinematic raw film...&#10;SCENE 2: Precision Machining RATIO: 16:9 STYLE: Cinematic raw film...&#10;SCENE 3: Thermal Inspection RATIO: 16:9 STYLE: Cinematic raw film..."
                      value={prompts}
                      onChange={(e) => setPrompts(e.target.value)}
                      className="min-h-[200px] font-mono text-sm leading-relaxed"
                    />
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <Badge variant="secondary" className="gap-2">
                        <ListChecks />
                        {promptList.length} PROMPT{promptList.length !== 1 ? 'S' : ''} | {prompts.split('\n').length} LINE{prompts.split('\n').length !== 1 ? 'S' : ''}
                      </Badge>
                      <div className="flex gap-2">
                        <label htmlFor="import-prompts">
                          <input
                            id="import-prompts"
                            type="file"
                            accept=".txt"
                            onChange={handleImportPrompts}
                            className="hidden"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                          >
                            <span className="cursor-pointer">
                              <Upload className="mr-2" />
                              Import File
                            </span>
                          </Button>
                        </label>
                        {promptList.length > 0 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPrompts('')}
                          >
                            <XCircle className="mr-2" />
                            Clear All
                          </Button>
                        )}
                      </div>
                    </div>
                    {promptList.length === 0 && prompts.trim().length > 0 && (
                      <Alert variant="destructive">
                        <Warning className="h-4 w-4" />
                        <AlertDescription>
                          No valid prompts detected. Make sure each prompt is on a separate line.
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>

                {videoJobs.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between text-lg uppercase tracking-wide">
                        <span className="flex items-center gap-2">
                          <CircleNotch className={isProcessing ? 'animate-spin' : ''} />
                          GENERATION PROGRESS
                        </span>
                        <Badge variant={isProcessing ? 'default' : 'secondary'}>
                          {completedJobs} / {totalJobs}
                        </Badge>
                      </CardTitle>
                      <CardDescription>
                        Tracking all video generation jobs
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Progress value={overallProgress} className="h-2" />
                      <ScrollArea className="h-[300px] pr-4">
                        <div className="space-y-3">
                          {videoJobs.map((job, index) => (
                            <div
                              key={job.id}
                              className="p-4 rounded-lg border bg-card flex items-start gap-3 group"
                            >
                              {job.thumbnail && (
                                <button
                                  onClick={() => setPreviewVideo(job)}
                                  className="shrink-0 rounded overflow-hidden border-2 border-border hover:border-primary transition-colors cursor-pointer"
                                >
                                  <img 
                                    src={job.thumbnail} 
                                    alt="Video thumbnail" 
                                    className="w-24 h-14 object-cover"
                                  />
                                </button>
                              )}
                              <Badge variant="outline" className="mt-1 shrink-0">
                                {index + 1}
                              </Badge>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate mb-2">
                                  {job.prompt}
                                </p>
                                {job.status === 'processing' && (
                                  <Progress value={job.progress} className="h-1" />
                                )}
                              </div>
                              <div className="shrink-0">
                                {job.status === 'queued' && (
                                  <Badge variant="secondary">
                                    <Clock className="mr-1" size={14} />
                                    QUEUED
                                  </Badge>
                                )}
                                {job.status === 'processing' && (
                                  <Badge>
                                    <CircleNotch className="mr-1 animate-spin" size={14} />
                                    {job.progress}%
                                  </Badge>
                                )}
                                {job.status === 'completed' && (
                                  <Badge className="bg-success text-success-foreground">
                                    <CheckCircle className="mr-1" size={14} weight="fill" />
                                    DONE
                                  </Badge>
                                )}
                                {job.status === 'error' && (
                                  <Badge variant="destructive">
                                    <XCircle className="mr-1" size={14} weight="fill" />
                                    ERROR
                                  </Badge>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                )}
              </div>

              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg uppercase tracking-wide">
                      CONFIGURATION
                    </CardTitle>
                    <CardDescription>
                      Video generation settings
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="aspect-ratio" className="text-xs uppercase tracking-wide">
                        Aspect Ratio
                      </Label>
                      <Select value={aspectRatio} onValueChange={setAspectRatio}>
                        <SelectTrigger id="aspect-ratio">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="16:9">16:9 (Landscape)</SelectItem>
                          <SelectItem value="9:16">9:16 (Portrait)</SelectItem>
                          <SelectItem value="1:1">1:1 (Square)</SelectItem>
                          <SelectItem value="4:3">4:3 (Standard)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="style" className="text-xs uppercase tracking-wide">
                        Style / Quality
                      </Label>
                      <Select value={style} onValueChange={setStyle}>
                        <SelectTrigger id="style">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cinematic">Cinematic Raw Film</SelectItem>
                          <SelectItem value="documentary">Documentary Grade</SelectItem>
                          <SelectItem value="realistic">Realistic</SelectItem>
                          <SelectItem value="artistic">Artistic</SelectItem>
                          <SelectItem value="fast">Fast (Lower Quality)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="duration" className="text-xs uppercase tracking-wide">
                        Duration (seconds)
                      </Label>
                      <Input
                        id="duration"
                        type="number"
                        min="1"
                        max="60"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                      />
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label htmlFor="concurrent" className="text-xs uppercase tracking-wide">
                        Concurrent Batches (1-4)
                      </Label>
                      <Input
                        id="concurrent"
                        type="number"
                        min="1"
                        max="4"
                        value={concurrentBatches}
                        onChange={(e) => setConcurrentBatches(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        {batchGroups.length} batch group{batchGroups.length !== 1 ? 's' : ''} will be processed
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="delay" className="text-xs uppercase tracking-wide">
                        Delay Between Batches (seconds)
                      </Label>
                      <Input
                        id="delay"
                        type="number"
                        min="0"
                        max="300"
                        value={delay}
                        onChange={(e) => setDelay(e.target.value)}
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="upscaling" className="text-xs uppercase tracking-wide">
                          Auto Upscaling
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          16:9 (1080p)
                        </p>
                      </div>
                      <Switch
                        id="upscaling"
                        checked={upscaling}
                        onCheckedChange={setUpscaling}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="text-xs uppercase tracking-wide flex items-center gap-2">
                          <CloudArrowDown />
                          Cloud Storage
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Coming soon
                        </p>
                      </div>
                      <Switch disabled />
                    </div>
                  </CardContent>
                </Card>

                <Dialog open={verifyDialogOpen} onOpenChange={setVerifyDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      className="w-full"
                      size="lg"
                      disabled={promptList.length === 0 || !tokenSaved || isProcessing}
                    >
                      <Play className="mr-2" weight="fill" />
                      {isProcessing ? 'PROCESSING...' : 'START GENERATION'}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh]">
                    <DialogHeader>
                      <DialogTitle className="uppercase tracking-wide">Verify Generation</DialogTitle>
                      <DialogDescription>
                        Review your configuration before starting batch generation
                      </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground text-xs uppercase">Prompts</p>
                          <p className="font-semibold">{promptList.length}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs uppercase">Aspect Ratio</p>
                          <p className="font-semibold">{aspectRatio}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs uppercase">Style</p>
                          <p className="font-semibold">{style}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs uppercase">Duration</p>
                          <p className="font-semibold">{duration}s</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs uppercase">Concurrent</p>
                          <p className="font-semibold">{concurrentBatches}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs uppercase">Batch Delay</p>
                          <p className="font-semibold">{delay}s</p>
                        </div>
                      </div>

                      <Separator />

                      <div>
                        <p className="text-sm font-semibold mb-3 uppercase">Prompts to Generate</p>
                        <ScrollArea className="h-[300px] rounded-md border p-4">
                          <div className="space-y-3">
                            {promptList.map((prompt, index) => (
                              <div key={index} className="flex gap-3">
                                <Badge variant="outline">{index + 1}</Badge>
                                <p className="text-sm flex-1">{prompt}</p>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    </div>

                    <DialogFooter>
                      <Button variant="outline" onClick={() => setVerifyDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleStartGeneration}>
                        <Play className="mr-2" weight="fill" />
                        Confirm & Start
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                {!tokenSaved && (
                  <Alert>
                    <Warning className="h-4 w-4" />
                    <AlertDescription>
                      Save your API token to enable video generation
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="history" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-lg uppercase tracking-wide">
                      <ClockCounterClockwise />
                      VIDEO HISTORY
                    </CardTitle>
                    <CardDescription>
                      Browse and replay previously generated videos
                    </CardDescription>
                  </div>
                  {(history?.length || 0) > 0 && (
                    <Button variant="outline" size="sm" onClick={handleClearHistory}>
                      <Trash className="mr-2" size={16} />
                      Clear All
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative">
                  <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                  <Input
                    placeholder="Search by prompt, style, or aspect ratio..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {filteredHistory.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <VideoCamera size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">
                      {searchQuery ? 'No videos match your search' : 'No videos in history yet'}
                    </p>
                    <p className="text-sm mt-2">
                      {searchQuery ? 'Try a different search term' : 'Generate your first video to see it here'}
                    </p>
                  </div>
                ) : (
                  <ScrollArea className="h-[600px] pr-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredHistory.map((item) => (
                        <Card key={item.id} className="overflow-hidden group hover:border-primary transition-colors">
                          <button
                            onClick={() => setPreviewVideo(item)}
                            className="w-full relative"
                          >
                            <img 
                              src={item.thumbnail} 
                              alt="Video thumbnail"
                              className="w-full h-40 object-cover"
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <Play size={48} weight="fill" className="text-white" />
                            </div>
                          </button>
                          <CardContent className="p-4 space-y-3">
                            <p className="text-sm font-medium line-clamp-2 min-h-[2.5rem]">
                              {item.prompt}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <Badge variant="secondary" className="text-xs">
                                {item.settings.aspectRatio}
                              </Badge>
                              <Badge variant="secondary" className="text-xs">
                                {item.settings.style}
                              </Badge>
                              <Badge variant="secondary" className="text-xs">
                                {item.settings.duration}s
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {new Date(item.timestamp).toLocaleString()}
                            </p>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex-1"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleReplaySettings(item)
                                }}
                              >
                                <ClockCounterClockwise className="mr-2" size={14} />
                                Replay
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleDeleteHistoryItem(item.id)
                                }}
                              >
                                <Trash size={14} />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Dialog open={!!previewVideo} onOpenChange={(open) => !open && setPreviewVideo(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle className="uppercase tracking-wide">Video Preview</DialogTitle>
              <DialogDescription>
                {previewVideo?.prompt}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="relative bg-black rounded-lg overflow-hidden aspect-video flex items-center justify-center">
                {previewVideo?.thumbnail && (
                  <img 
                    src={previewVideo.thumbnail} 
                    alt="Video preview"
                    className="w-full h-full object-contain"
                  />
                )}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-white text-center space-y-2">
                    <Play size={64} weight="fill" className="mx-auto opacity-80" />
                    <p className="text-sm opacity-80">Video playback simulation</p>
                  </div>
                </div>
              </div>
              {'settings' in (previewVideo || {}) && (
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs uppercase">Aspect Ratio</p>
                    <p className="font-semibold">{(previewVideo as HistoryItem)?.settings.aspectRatio}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs uppercase">Style</p>
                    <p className="font-semibold">{(previewVideo as HistoryItem)?.settings.style}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs uppercase">Duration</p>
                    <p className="font-semibold">{(previewVideo as HistoryItem)?.settings.duration}s</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs uppercase">Upscaling</p>
                    <p className="font-semibold">{(previewVideo as HistoryItem)?.settings.upscaling ? 'Yes' : 'No'}</p>
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setPreviewVideo(null)}>
                Close
              </Button>
              <Button onClick={() => {
                toast.success('Download started (simulated)')
              }}>
                <DownloadSimple className="mr-2" />
                Download
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}

export default App
