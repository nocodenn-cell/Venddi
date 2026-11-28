import { Card, CardContent } from '@/components/ui'
import { Hammer } from 'lucide-react'

export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h1>
        <p className="text-sm text-gray-500 mt-1">{description}</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <div className="w-14 h-14 bg-gray-100 ring-1 ring-gray-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Hammer className="h-6 w-6 text-gray-600" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Em desenvolvimento</h2>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Este módulo está sendo construído na próxima sprint. 
              Acompanhe o progresso no roadmap do projeto.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
