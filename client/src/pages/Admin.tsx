import { useQuery, useMutation } from "@tanstack/react-query";
import { type Supporter, type Activity, type News, type Proposal } from "@shared/schema";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, LogOut, Download, Users, Calendar, Newspaper, Lightbulb, Plus, Palette } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertActivitySchema, insertNewsSchema, insertProposalSchema } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useEffect } from "react";

export default function Admin() {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "colorado");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const { data: supporters, isLoading: loadingSupporters } = useQuery<Supporter[]>({
    queryKey: ["/api/supporters"],
  });

  const { data: activities, isLoading: loadingActivities } = useQuery<Activity[]>({
    queryKey: ["/api/activities"],
  });

  const { data: news, isLoading: loadingNews } = useQuery<News[]>({
    queryKey: ["/api/news"],
  });

  const { data: proposals, isLoading: loadingProposals } = useQuery<Proposal[]>({
    queryKey: ["/api/proposals"],
  });

  const createActivityMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/activities", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({ title: "Éxito", description: "Actividad creada correctamente" });
    },
  });

  const createNewsMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/news", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      toast({ title: "Éxito", description: "Noticia publicada correctamente" });
    },
  });

  const createProposalMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/proposals", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
      toast({ title: "Éxito", description: "Propuesta añadida correctamente" });
    },
  });

  const activityForm = useForm({
    resolver: zodResolver(insertActivitySchema),
    defaultValues: { title: "", description: "", date: new Date().toISOString().split("T")[0], imageUrl: "" },
  });

  const newsForm = useForm({
    resolver: zodResolver(insertNewsSchema),
    defaultValues: { title: "", content: "", imageUrl: "" },
  });

  const proposalForm = useForm({
    resolver: zodResolver(insertProposalSchema),
    defaultValues: { title: "", description: "", category: "Salud" },
  });

  const exportToExcel = () => {
    if (!supporters) return;
    const headers = "Nombre,Barrio,Teléfono,Mensaje,Fecha\n";
    const csvContent = "data:text/csv;charset=utf-8," + 
      headers + 
      supporters.map(s => `${s.name},${s.neighborhood},${s.phone},${s.message || ""},${s.createdAt}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "simpatizantes.csv");
    document.body.appendChild(link);
    link.click();
  };

  if (loadingSupporters || loadingActivities || loadingNews || loadingProposals) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-red-700" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-red-700 text-white p-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold">Panel de Control Electoral</h1>
          <div className="flex items-center gap-4">
            <Select value={theme} onValueChange={setTheme}>
              <SelectTrigger className="w-[180px] bg-red-800 border-red-600 text-white">
                <Palette className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Cambiar Estilo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="colorado">Colorado (Rojo)</SelectItem>
                <SelectItem value="liberal">Liberal (Azul)</SelectItem>
                <SelectItem value="alianza">Alianza (Verde)</SelectItem>
              </SelectContent>
            </Select>
            <span>Bienvenido, {user?.username}</span>
            <Button variant="ghost" size="sm" onClick={() => logoutMutation.mutate()} className="text-white hover:bg-red-800">
              <LogOut className="h-4 w-4 mr-2" /> Salir
            </Button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto py-8 px-4">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-white border shadow-sm">
            <TabsTrigger value="overview">Resumen</TabsTrigger>
            <TabsTrigger value="supporters">Simpatizantes</TabsTrigger>
            <TabsTrigger value="content">Contenido</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card><CardHeader className="pb-2 flex flex-row items-center justify-between"><CardTitle className="text-sm font-medium">Simpatizantes</CardTitle><Users className="h-4 w-4 text-muted-foreground"/></CardHeader><CardContent><div className="text-2xl font-bold">{supporters?.length || 0}</div></CardContent></Card>
              <Card><CardHeader className="pb-2 flex flex-row items-center justify-between"><CardTitle className="text-sm font-medium">Actividades</CardTitle><Calendar className="h-4 w-4 text-muted-foreground"/></CardHeader><CardContent><div className="text-2xl font-bold">{activities?.length || 0}</div></CardContent></Card>
              <Card><CardHeader className="pb-2 flex flex-row items-center justify-between"><CardTitle className="text-sm font-medium">Noticias</CardTitle><Newspaper className="h-4 w-4 text-muted-foreground"/></CardHeader><CardContent><div className="text-2xl font-bold">{news?.length || 0}</div></CardContent></Card>
              <Card><CardHeader className="pb-2 flex flex-row items-center justify-between"><CardTitle className="text-sm font-medium">Propuestas</CardTitle><Lightbulb className="h-4 w-4 text-muted-foreground"/></CardHeader><CardContent><div className="text-2xl font-bold">{proposals?.length || 0}</div></CardContent></Card>
            </div>
          </TabsContent>

          <TabsContent value="supporters">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div><CardTitle>Lista de Simpatizantes</CardTitle><CardDescription>Personas registradas en la plataforma.</CardDescription></div>
                <Button onClick={exportToExcel} variant="outline" size="sm"><Download className="h-4 w-4 mr-2" /> Exportar CSV</Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader><TableRow><TableHead>Nombre</TableHead><TableHead>Barrio</TableHead><TableHead>Teléfono</TableHead><TableHead>Mensaje</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {supporters?.map((s) => (<TableRow key={s.id}><TableCell className="font-medium">{s.name}</TableCell><TableCell>{s.neighborhood}</TableCell><TableCell>{s.phone}</TableCell><TableCell className="max-w-xs truncate">{s.message}</TableCell></TableRow>))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div><CardTitle>Noticias y Blog</CardTitle><CardDescription>Gestiona las publicaciones de la campaña.</CardDescription></div>
                  <Dialog>
                    <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-2"/> Nueva Noticia</Button></DialogTrigger>
                    <DialogContent>
                      <DialogHeader><DialogTitle>Publicar Noticia</DialogTitle></DialogHeader>
                      <Form {...newsForm}><form onSubmit={newsForm.handleSubmit(data => createNewsMutation.mutate(data))} className="space-y-4">
                        <FormField control={newsForm.control} name="title" render={({field}) => (<FormItem><FormLabel>Título</FormLabel><FormControl><Input {...field}/></FormControl></FormItem>)}/>
                        <FormField control={newsForm.control} name="content" render={({field}) => (<FormItem><FormLabel>Contenido</FormLabel><FormControl><Textarea {...field}/></FormControl></FormItem>)}/>
                        <FormField control={newsForm.control} name="imageUrl" render={({field}) => (<FormItem><FormLabel>Imagen URL</FormLabel><FormControl><Input {...field}/></FormControl></FormItem>)}/>
                        <Button type="submit" className="w-full bg-red-700" disabled={createNewsMutation.isPending}>Publicar</Button>
                      </form></Form>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {news?.map(n => (
                      <div key={n.id} className="p-3 border rounded-lg flex justify-between items-center">
                        <span className="font-medium">{n.title}</span>
                        <span className="text-xs text-muted-foreground">{new Date(n.date).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div><CardTitle>Propuestas</CardTitle><CardDescription>Plan de gobierno segmentado.</CardDescription></div>
                  <Dialog>
                    <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-2"/> Nueva Propuesta</Button></DialogTrigger>
                    <DialogContent>
                      <DialogHeader><DialogTitle>Añadir Propuesta</DialogTitle></DialogHeader>
                      <Form {...proposalForm}><form onSubmit={proposalForm.handleSubmit(data => createProposalMutation.mutate(data))} className="space-y-4">
                        <FormField control={proposalForm.control} name="title" render={({field}) => (<FormItem><FormLabel>Título</FormLabel><FormControl><Input {...field}/></FormControl></FormItem>)}/>
                        <FormField control={proposalForm.control} name="description" render={({field}) => (<FormItem><FormLabel>Descripción</FormLabel><FormControl><Textarea {...field}/></FormControl></FormItem>)}/>
                        <FormField control={proposalForm.control} name="category" render={({field}) => (
                          <FormItem><FormLabel>Categoría</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecciona una categoría"/></SelectTrigger></FormControl>
                              <SelectContent><SelectItem value="Salud">Salud</SelectItem><SelectItem value="Educación">Educación</SelectItem><SelectItem value="Infraestructura">Infraestructura</SelectItem><SelectItem value="Seguridad">Seguridad</SelectItem></SelectContent>
                            </Select>
                          </FormItem>
                        )}/>
                        <Button type="submit" className="w-full bg-red-700" disabled={createProposalMutation.isPending}>Añadir</Button>
                      </form></Form>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {proposals?.map(p => (
                      <div key={p.id} className="p-3 border rounded-lg flex justify-between items-center">
                        <span className="font-medium">{p.title}</span>
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">{p.category}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
