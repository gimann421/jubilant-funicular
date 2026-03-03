"use client"

import { useRouter } from "next/navigation"
import { useState, FormEvent } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search } from "lucide-react"

interface DomainSearchBarProps {
  defaultValue?: string
}

export function DomainSearchBar({ defaultValue = "" }: DomainSearchBarProps) {
  const router = useRouter()
  const [value, setValue] = useState(defaultValue)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const query = value.trim().toLowerCase()
    if (!query) return
    router.push(`/search?q=${encodeURIComponent(query)}`)
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-xl gap-2">
      <Input
        type="text"
        placeholder="Search for a domain (e.g. mybusiness.com)"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="flex-1 text-base h-12"
        autoComplete="off"
        spellCheck={false}
      />
      <Button type="submit" size="lg" className="gap-2 h-12">
        <Search className="h-4 w-4" />
        Search
      </Button>
    </form>
  )
}
