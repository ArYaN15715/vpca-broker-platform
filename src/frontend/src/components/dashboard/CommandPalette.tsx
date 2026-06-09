import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import clientsData from "@/data/mock/clients.json";
import leadsData from "@/data/mock/leads.json";
import propertiesData from "@/data/mock/properties.json";
import { useRouter } from "@tanstack/react-router";
import { Building2, Clock, Inbox, MapPin, Search, Users } from "lucide-react";
import { useEffect, useState } from "react";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MAX_RECENT = 5;

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("vpca_recent_searches") ?? "[]");
    } catch {
      return [];
    }
  });
  const [query, setQuery] = useState("");

  // Cmd+K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        onOpenChange(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onOpenChange]);

  const saveRecent = (term: string) => {
    const updated = [term, ...recentSearches.filter((s) => s !== term)].slice(
      0,
      MAX_RECENT,
    );
    setRecentSearches(updated);
    try {
      localStorage.setItem("vpca_recent_searches", JSON.stringify(updated));
    } catch {
      /* ignore */
    }
  };

  const navigate = (path: string, label: string) => {
    saveRecent(label);
    onOpenChange(false);
    setQuery("");
    router.navigate({ to: path });
  };

  // Filter results by query
  const q = query.toLowerCase();
  const filteredProperties = (
    propertiesData as Array<{
      id: string;
      title: string;
      location: { area: string };
    }>
  )
    .filter(
      (p) =>
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.location.area.toLowerCase().includes(q),
    )
    .slice(0, 4);
  const filteredClients = (
    clientsData as Array<{ id: string; name: string; phone: string }>
  )
    .filter((c) => !q || c.name.toLowerCase().includes(q))
    .slice(0, 3);
  const filteredLeads = (
    leadsData as Array<{ id: string; name: string; status: string }>
  )
    .filter((l) => !q || l.name.toLowerCase().includes(q))
    .slice(0, 3);

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      data-ocid="command.palette"
    >
      <CommandInput
        placeholder="Search properties, clients, leads, locations…"
        value={query}
        onValueChange={setQuery}
        data-ocid="command.input"
      />
      <CommandList>
        <CommandEmpty>
          <div className="flex flex-col items-center py-6 text-muted-foreground">
            <Search size={24} className="mb-2 opacity-40" />
            <p className="text-sm">No results found for "{query}"</p>
          </div>
        </CommandEmpty>

        {/* Recent Searches */}
        {!query && recentSearches.length > 0 && (
          <>
            <CommandGroup heading="Recent">
              {recentSearches.map((term) => (
                <CommandItem
                  key={term}
                  onSelect={() => {
                    setQuery(term);
                  }}
                  className="gap-2"
                  data-ocid="command.recent_item"
                >
                  <Clock size={14} className="text-muted-foreground" />
                  {term}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}

        {/* Properties */}
        {filteredProperties.length > 0 && (
          <CommandGroup heading="Properties">
            {filteredProperties.map((prop) => (
              <CommandItem
                key={prop.id}
                onSelect={() => navigate("/dashboard/properties", prop.title)}
                className="gap-2"
                data-ocid={`command.property.${prop.id}`}
              >
                <Building2 size={15} className="text-muted-foreground" />
                <span className="flex-1 truncate">{prop.title}</span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <MapPin size={11} />
                  {prop.location.area}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {/* Clients */}
        {filteredClients.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Clients">
              {filteredClients.map((client) => (
                <CommandItem
                  key={client.id}
                  onSelect={() => navigate("/dashboard/clients", client.name)}
                  className="gap-2"
                  data-ocid={`command.client.${client.id}`}
                >
                  <Users size={15} className="text-muted-foreground" />
                  <span>{client.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {/* Leads */}
        {filteredLeads.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Leads">
              {filteredLeads.map((lead) => (
                <CommandItem
                  key={lead.id}
                  onSelect={() => navigate("/dashboard/leads", lead.name)}
                  className="gap-2"
                  data-ocid={`command.lead.${lead.id}`}
                >
                  <Inbox size={15} className="text-muted-foreground" />
                  <span>{lead.name}</span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {lead.status}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}
