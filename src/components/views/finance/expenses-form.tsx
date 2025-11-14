
'use client';

import { useEffect, useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ArrowLeft, Fuel, Utensils, Wrench, Sprout, Car, ShieldCheck, Wallet, Droplets, Flame, Zap, CalendarIcon, Gauge } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { Expense, ExpenseCategory, FuelType } from '@/lib/types';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { useProfile } from '@/hooks/use-profile';
import { DateRange } from 'react-day-picker';


const expenseSchema = z.object({
  amount: z.coerce.number().positive('O valor deve ser maior que zero.'),
  category: z.enum(['fuel', 'maintenance', 'food', 'rental', 'insurance_tax', 'other'], {
    required_error: 'Você precisa selecionar uma categoria de despesa.',
  }),
  date: z.date({
    required_error: 'A data da despesa é obrigatória.',
  }),
  description: z.string().optional(),
  notes: z.string().optional(),
  odometer: z.coerce.number().optional(),
  // Fuel-specific fields
  fuelType: z.enum(['gasoline_alcohol', 'gnv', 'electric']).optional(),
  isFullTank: z.boolean().optional(),
  liters: z.coerce.number().optional(),
  pricePerLiter: z.coerce.number().optional(),
  cubicMeters: z.coerce.number().optional(),
  pricePerCubicMeter: z.coerce.number().optional(),
  kWh: z.coerce.number().optional(),
  pricePerKWh: z.coerce.number().optional(),
  // Rental-specific fields
  rentalPeriod: z.object({
    from: z.date().optional(),
    to: z.date().optional(),
  }).optional(),
}).refine(data => {
    if (data.category && data.category !== 'fuel' && (!data.description || data.description.trim() === '')) {
        return false;
    }
    return true;
}, {
    message: 'A descrição da despesa é obrigatória.',
    path: ['description'],
}).refine(data => {
    if (data.category === 'rental' && (!data.rentalPeriod?.from || !data.rentalPeriod?.to)) {
        return false;
    }
    return true;
}, {
    message: 'O período de locação é obrigatório.',
    path: ['rentalPeriod'],
});

const expenseCategories: { value: ExpenseCategory, label: string, icon: React.ElementType }[] = [
    { value: 'fuel', label: 'Combustível', icon: Fuel },
    { value: 'maintenance', label: 'Manutenção', icon: Wrench },
    { value: 'food', label: 'Alimentação', icon: Utensils },
    { value: 'rental', label: 'Locação', icon: Car },
    { value: 'insurance_tax', label: 'Seguro/Taxas', icon: ShieldCheck },
    { value: 'other', label: 'Outros', icon: Sprout },
]

const fuelTypes: { value: FuelType, label: string, icon: React.ElementType }[] = [
    { value: 'gasoline_alcohol', label: 'Gasolina/Álcool', icon: Droplets },
    { value: 'gnv', label: 'GNV', icon: Flame },
    { value: 'electric', label: 'Elétrico', icon: Zap },
]

interface ExpensesFormProps {
  onSave: (expense: Omit<Expense, 'id'>) => void;
  onBack: () => void;
}

export default function ExpensesForm({ onSave, onBack }: ExpensesFormProps) {
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | null>(null);
  const { toast } = useToast();
  const { profile } = useProfile();
  const currentVehicle = useMemo(() => profile?.vehicles.find(v => v.isCurrent), [profile]);


  const form = useForm<z.infer<typeof expenseSchema>>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      amount: undefined,
      date: new Date(),
      description: '',
      notes: '',
      fuelType: 'gasoline_alcohol',
      isFullTank: false,
      odometer: currentVehicle?.currentKm,
      rentalPeriod: {
        from: new Date(),
        to: addDays(new Date(), 7),
      },
    },
  });

  const selectedFuelType = form.watch('fuelType');
  const isFuelCategory = useMemo(() => selectedCategory === 'fuel', [selectedCategory]);
  const isRentalCategory = useMemo(() => selectedCategory === 'rental', [selectedCategory]);

  useEffect(() => {
    if (selectedCategory) {
      form.setValue('category', selectedCategory);
      if (currentVehicle) {
          form.setValue('odometer', currentVehicle.currentKm);
      }
    }
  }, [selectedCategory, form, currentVehicle]);


  const onSubmit = (values: z.infer<typeof expenseSchema>) => {
    const expenseDescription = values.category === 'fuel'
        ? `Abastecimento ${fuelTypes.find(ft => ft.value === values.fuelType)?.label || ''}`.trim()
        : values.description!;
        
    let volume: number | undefined;
    if (values.category === 'fuel') {
        switch (values.fuelType) {
            case 'gasoline_alcohol':
                 if (values.liters) {
                    volume = values.liters;
                } else if (values.amount && values.pricePerLiter && values.pricePerLiter > 0) {
                    volume = values.amount / values.pricePerLiter;
                }
                break;
            case 'gnv':
                 if (values.cubicMeters) {
                    volume = values.cubicMeters;
                } else if (values.amount && values.pricePerCubicMeter && values.pricePerCubicMeter > 0) {
                    volume = values.amount / values.pricePerCubicMeter;
                }
                break;
            case 'electric':
                if (values.kWh) {
                    volume = values.kWh;
                } else if (values.amount && values.pricePerKWh && values.pricePerKWh > 0) {
                    volume = values.amount / values.pricePerKWh;
                }
                break;
        }
    }

    onSave({
        amount: values.amount,
        category: values.category,
        description: expenseDescription,
        notes: values.notes,
        date: values.date.toISOString(),
        odometer: values.odometer,
        isFullTank: values.isFullTank,
        liters: volume, // Save the correct volume here
        rentalStartDate: values.rentalPeriod?.from?.toISOString(),
        rentalEndDate: values.rentalPeriod?.to?.toISOString(),
    });
    const categoryLabel = expenseCategories.find(c => c.value === values.category)?.label || 'Despesa';
    toast({
      title: 'Despesa adicionada!',
      description: `R$ ${values.amount.toFixed(2)} (${categoryLabel}) adicionados às suas despesas.`,
    });
    form.reset({date: new Date()});
    setSelectedCategory(null);
  };

  const handleCategorySelect = (category: ExpenseCategory) => {
    setSelectedCategory(category);
  };

  const handleBackToCategorySelection = () => {
    setSelectedCategory(null);
    form.reset({date: new Date()});
  };

  if (!selectedCategory) {
    return (
      <div className="p-4 space-y-6">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
        <Card>
          <CardHeader>
            <CardTitle>Adicionar Despesa</CardTitle>
            <CardDescription>Selecione a categoria da despesa.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {expenseCategories.map((cat) => (
              <Card
                key={cat.value}
                className="flex flex-col items-center justify-center p-4 text-center hover:bg-muted/60 cursor-pointer transition-colors shadow-lg hover:shadow-primary/20 h-32"
                onClick={() => handleCategorySelect(cat.value)}
              >
                <div className="p-3 bg-primary/10 rounded-full mb-3">
                  <cat.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-semibold text-sm">{cat.label}</h3>
              </Card>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentCategoryLabel = expenseCategories.find(c => c.value === selectedCategory)?.label || '';
  
  const createFuelField = (name: any, label: string, placeholder: string) => (
    <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
            <FormItem>
                <FormLabel>{label}</FormLabel>
                <FormControl>
                    <Input
                        type="number"
                        step="any"
                        placeholder={placeholder}
                        {...field}
                        onChange={(e) => field.onChange(e.target.value === '' ? undefined : e.target.valueAsNumber)}
                        value={field.value ?? ''}
                    />
                </FormControl>
                <FormMessage />
            </FormItem>
        )}
    />
  );


  const renderFuelForm = () => (
     <Card className="bg-muted/50">
        <CardHeader>
            <CardTitle className="text-lg">Detalhes do Abastecimento</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
            <FormField
                control={form.control}
                name="fuelType"
                render={({ field }) => (
                    <FormItem className="space-y-3">
                        <FormLabel>Tipo de Combustível</FormLabel>
                        <FormControl>
                        <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="grid grid-cols-3 gap-4"
                        >
                            {fuelTypes.map(ft => (
                                <FormItem key={ft.value} className="flex-1">
                                    <FormControl>
                                        <RadioGroupItem value={ft.value} id={ft.value} className="sr-only peer" />
                                    </FormControl>
                                    <Label 
                                        htmlFor={ft.value} 
                                        className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-4 text-sm hover:bg-accent hover:text-accent-foreground cursor-pointer peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary h-full"
                                    >
                                        <ft.icon className="mb-2 h-5 w-5" />
                                        {ft.label}
                                    </Label>
                                </FormItem>
                            ))}
                        </RadioGroup>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            
            <div className='space-y-4 rounded-lg bg-background/50 p-4'>
                {createFuelField('amount', 'Valor Total (R$)', 'Ex: 150,75')}

                 {selectedFuelType === 'gasoline_alcohol' && (
                    <div className="grid grid-cols-2 gap-4">
                        {createFuelField('liters', 'Litros (L)', 'Ex: 40')}
                        {createFuelField('pricePerLiter', 'Preço/Litro', 'Ex: 5,89')}
                    </div>
                )}
                {selectedFuelType === 'gnv' && (
                    <div className="grid grid-cols-2 gap-4">
                        {createFuelField('cubicMeters', 'm³', 'Ex: 15')}
                        {createFuelField('pricePerCubicMeter', 'Preço/m³', 'Ex: 4,50')}
                    </div>
                )}
                {selectedFuelType === 'electric' && (
                    <div className="grid grid-cols-2 gap-4">
                        {createFuelField('kWh', 'kWh', 'Ex: 50')}
                        {createFuelField('pricePerKWh', 'Preço/kWh', 'Ex: 0,90')}
                    </div>
                )}

                <FormField
                    control={form.control}
                    name="odometer"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel className="flex items-center gap-2"><Gauge className="h-4 w-4"/> Odômetro (KM)</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="Ex: 55123" {...field} value={field.value ?? ''} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                    <FormItem className="flex flex-col">
                        <FormLabel>Data</FormLabel>
                        <Popover>
                        <PopoverTrigger asChild>
                            <FormControl>
                            <Button
                                variant={"outline"}
                                className={cn(
                                "w-full pl-3 text-left font-normal bg-background",
                                !field.value && "text-muted-foreground"
                                )}
                            >
                                {field.value ? (
                                format(field.value, "PPP", { locale: ptBR })
                                ) : (
                                <span>Escolha</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                            </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) => date > new Date()}
                                initialFocus
                            />
                        </PopoverContent>
                        </Popover>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                
                <FormField
                    control={form.control}
                    name="isFullTank"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border bg-background/50 p-3 shadow-sm">
                            <div className="space-y-0.5">
                                <FormLabel>{selectedFuelType === 'electric' ? 'Carga Completa?' : 'Tanque Cheio?'}</FormLabel>
                                <FormDescription>
                                    {selectedFuelType === 'electric' ? 'Marque se você carregou até 100%.' : 'Marque se você encheu o tanque.'}
                                </FormDescription>
                            </div>
                            <FormControl>
                                <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                />
                            </FormControl>
                        </FormItem>
                    )}
                />

                 <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Observações (Opcional)</FormLabel>
                        <FormControl>
                            <Textarea className="bg-background" placeholder="Adicione notas aqui. Ex: Posto Shell, promoção..." {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>
        </CardContent>
    </Card>
  );

  const renderGenericExpenseForm = () => (
    <>
      <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
          <FormItem>
              <FormLabel>Descrição da Despesa</FormLabel>
              <FormControl>
                  <Input placeholder={isRentalCategory ? 'Ex: Aluguel semanal Kinto' : 'Ex: Almoço, Troca de pneu'} {...field} autoFocus />
              </FormControl>
              <FormMessage />
          </FormItem>
          )}
      />
      
      <Separator />

      <div className="grid md:grid-cols-2 gap-6">
        <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
            <FormItem>
                <FormLabel>Valor Total da Despesa (R$)</FormLabel>
                <FormControl>
                <Input type="number" step="0.01" placeholder="Ex: 70.00" {...field} value={field.value ?? ''} autoFocus={!isFuelCategory} />
                </FormControl>
                <FormMessage />
            </FormItem>
            )}
        />
        {isRentalCategory ? (
            <FormField
                control={form.control}
                name="rentalPeriod"
                render={({ field }) => (
                    <FormItem className="flex flex-col">
                        <FormLabel>Período de Locação</FormLabel>
                         <Popover>
                            <PopoverTrigger asChild>
                            <Button
                                id="date"
                                variant={"outline"}
                                className={cn(
                                "justify-start text-left font-normal",
                                !field.value?.from && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {field.value?.from ? (
                                field.value.to ? (
                                    <>
                                    {format(field.value.from, "LLL dd, y")} -{" "}
                                    {format(field.value.to, "LLL dd, y")}
                                    </>
                                ) : (
                                    format(field.value.from, "LLL dd, y")
                                )
                                ) : (
                                <span>Escolha um período</span>
                                )}
                            </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                initialFocus
                                mode="range"
                                defaultMonth={field.value?.from}
                                selected={field.value as DateRange}
                                onSelect={field.onChange}
                                numberOfMonths={2}
                            />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                    </FormItem>
                )}
            />
        ) : (
        <FormField
          control={form.control}
          name="odometer"
          render={({ field }) => (
          <FormItem>
              <FormLabel className="flex items-center gap-2"><Gauge className="h-4 w-4"/> Odômetro (KM)</FormLabel>
              <FormControl>
                  <Input type="number" placeholder="Ex: 55123" {...field} value={field.value ?? ''} />
              </FormControl>
              <FormMessage />
          </FormItem>
          )}
        />
        )}
      </div>

      <FormField
        control={form.control}
        name="date"
        render={({ field }) => (
        <FormItem className="flex flex-col">
            <FormLabel>Data de Pagamento</FormLabel>
            <Popover>
            <PopoverTrigger asChild>
                <FormControl>
                <Button
                    variant={"outline"}
                    className={cn(
                    "w-full pl-3 text-left font-normal",
                    !field.value && "text-muted-foreground"
                    )}
                >
                    {field.value ? (
                    format(field.value, "PPP", { locale: ptBR })
                    ) : (
                    <span>Escolha uma data</span>
                    )}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                </Button>
                </FormControl>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) => date > new Date()}
                    initialFocus
                />
            </PopoverContent>
            </Popover>
            <FormMessage />
        </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="notes"
        render={({ field }) => (
        <FormItem>
            <FormLabel>Observações (Opcional)</FormLabel>
            <FormControl>
                <Textarea placeholder="Adicione notas aqui. Ex: Troca de óleo, IPVA 2024..." {...field} />
            </FormControl>
            <FormMessage />
        </FormItem>
        )}
      />
    </>
  )


  return (
    <div className="p-4 space-y-6">
      <Button variant="ghost" onClick={handleBackToCategorySelection}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Voltar para Categorias
      </Button>
      <Card>
        <CardHeader>
          <CardTitle>Adicionar {currentCategoryLabel}</CardTitle>
          <CardDescription>Preencha os detalhes da sua despesa abaixo.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              {isFuelCategory ? renderFuelForm() : renderGenericExpenseForm()}
              
              <Button type="submit" className="w-full" size="lg">
                <Wallet className="mr-2 h-5 w-5" /> Salvar Despesa
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
