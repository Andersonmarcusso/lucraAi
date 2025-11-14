
'use client';

import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useLegal } from '@/hooks/use-legal';
import ReactMarkdown from 'react-markdown';

export default function PrivacyPolicyPage() {
    const router = useRouter();
    const { legalTexts, loading } = useLegal();

    return (
        <div className="flex items-center justify-center min-h-screen p-4 bg-background">
            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={() => router.back()} className="shrink-0">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <div className="flex-1">
                            <CardTitle className="text-2xl">Política de Privacidade</CardTitle>
                            <CardDescription>Informações sobre a coleta e uso de dados.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <ScrollArea className="h-96 pr-4">
                        {loading ? (
                             <div className="flex items-center justify-center h-full">
                                <Loader2 className="h-8 w-8 animate-spin" />
                             </div>
                        ) : (
                            <div className="prose dark:prose-invert max-w-none text-sm text-muted-foreground space-y-4">
                               <ReactMarkdown
                                  components={{
                                    h3: ({...props}) => <h3 className="font-semibold text-lg text-foreground pt-2" {...props} />,
                                    h4: ({...props}) => <h4 className="font-semibold text-md text-foreground" {...props} />,
                                    ul: ({...props}) => <ul className="list-disc pl-5 space-y-1" {...props} />,
                                  }}
                               >
                                  {legalTexts.privacyPolicy}
                               </ReactMarkdown>
                            </div>
                        )}
                    </ScrollArea>
                </CardContent>
            </Card>
        </div>
    );
}
