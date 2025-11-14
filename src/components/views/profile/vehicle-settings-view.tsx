
'use client';

import { useState } from 'react';
import { ArrowLeft, Car, PlusCircle, Edit, Fuel, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useProfile } from '@/hooks/use-profile';
import { useToast } from '@/hooks/use-toast';
import VehicleFormDialog from './vehicle-form-dialog';
import type { Vehicle } from '@/lib/types';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface VehicleSettingsViewProps {
  onBack: () => void;
}

export default function VehicleSettingsView({ onBack }: VehicleSettingsViewProps) {
  const { profile, setCurrentVehicle, addVehicle, updateSingleVehicle, deleteVehicle } = useProfile();
  const { toast } = useToast();
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | undefined>();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

  if (!profile) {
    return null;
  }

  const currentVehicle = profile.vehicles.find(v => v.isCurrent);
  const otherVehicles = profile.vehicles.filter(v => !v.isCurrent);

  const handleConfirmChange = () => {
    if (!selectedVehicleId) {
        toast({
            variant: 'destructive',
            title: 'Nenhum veículo selecionado',
            description: 'Por favor, selecione um veículo da lista para trocar.',
        });
        return;
    }
    setCurrentVehicle(selectedVehicleId);
    toast({
        title: 'Veículo alterado!',
        description: 'Seus turnos agora serão registrados com o novo veículo.',
    });
    setSelectedVehicleId(undefined);
  };
  
  const handleOpenDialog = (vehicle: Vehicle | null = null) => {
    setEditingVehicle(vehicle);
    setIsDialogOpen(true);
  };

  const handleSaveVehicle = (data: Omit<Vehicle, 'id' | 'isCurrent' | 'averageConsumption' | 'consumptionCalculationMethod'>, vehicleId?: string) => {
    if (vehicleId) {
      updateSingleVehicle(vehicleId, data);
      toast({ title: 'Veículo atualizado!', description: 'Os dados do veículo foram salvos.' });
    } else {
      addVehicle(data);
      toast({ title: 'Veículo adicionado!', description: 'O novo veículo está pronto para uso.' });
    }
  };

  const handleDeleteVehicle = (vehicleId: string) => {
    if (profile.vehicles.length <= 1) {
        toast({
            variant: 'destructive',
            title: 'Ação não permitida',
            description: 'Você deve ter pelo menos um veículo cadastrado.',
        });
        return;
    }
    deleteVehicle(vehicleId);
    toast({ title: 'Veículo excluído.', description: 'O veículo foi removido da sua garagem.' });
  };


  return (
    <>
      <div className="p-4 space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">Gerenciar Veículos</h1>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Car className="h-5 w-5" /> Veículo Atual
              </CardTitle>
              <CardDescription>
                Este é o veículo que você está usando para os turnos.
              </CardDescription>
            </div>
            {currentVehicle && (
              <Button variant="outline" size="sm" onClick={() => handleOpenDialog(currentVehicle)}>
                <Edit className="mr-2 h-4 w-4" /> Editar
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label>Modelo</Label>
                    <Input value={currentVehicle?.model || 'N/A'} readOnly />
                </div>
                <div>
                    <Label>Placa</Label>
                    <Input value={currentVehicle?.plate || 'N/A'} readOnly />
                </div>
              </div>
               <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label>Quilometragem Registrada</Label>
                    <Input type="text" value={currentVehicle ? `${currentVehicle.currentKm.toLocaleString('pt-BR')} km` : 'N/A'} readOnly />
                </div>
                 <div>
                    <Label className="flex items-center gap-2">
                        <Fuel size={16} /> Consumo Médio
                         <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Info size={14} className="cursor-help text-muted-foreground" />
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p className="max-w-xs">
                                        Calculado com base nos seus abastecimentos. A precisão aumenta com o uso do app.
                                        O método "Tanque Cheio" é o mais preciso.
                                    </p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </Label>
                    <Input 
                        value={currentVehicle?.averageConsumption ? `${currentVehicle.averageConsumption.toFixed(2)} km/L (${currentVehicle.consumptionCalculationMethod === 'full_tank' ? 'Preciso' : 'Estimado'})` : 'Calibrando...'} 
                        readOnly 
                    />
                </div>
              </div>
          </CardContent>
        </Card>

        {otherVehicles.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Trocar de Veículo</CardTitle>
              <CardDescription>
                Selecione outro veículo da sua lista para torná-lo o atual.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Select onValueChange={setSelectedVehicleId} value={selectedVehicleId}>
                    <SelectTrigger>
                        <SelectValue placeholder="Selecione um veículo para trocar" />
                    </SelectTrigger>
                    <SelectContent>
                        {otherVehicles.map(v => (
                            <SelectItem key={v.id} value={v.id}>{v.model} - {v.plate}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Button className="w-full" onClick={handleConfirmChange} disabled={!selectedVehicleId}>
                    Confirmar Troca de Veículo
                </Button>
            </CardContent>
          </Card>
        )}

        <Button variant="outline" className="w-full" onClick={() => handleOpenDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Adicionar Novo Veículo
        </Button>
      </div>
      <VehicleFormDialog 
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        vehicle={editingVehicle}
        onSave={handleSaveVehicle}
        onDelete={handleDeleteVehicle}
      />
    </>
  );
}
