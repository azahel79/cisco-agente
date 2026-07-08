import * as https from "node:https";
import { NextRequest, NextResponse } from "next/server";
import { defaultSolution } from "@/lib/sample-data";
import type { AgentSolution, Severity } from "@/types";

const modelBaseUrl = "https://generativelanguage.googleapis.com/v1beta/models";
const modelNames = ["gemini-2.5-flash", "gemini-flash-latest", "gemini-3.5-flash"];

const validSeverities: Severity[] = ["Informativo", "Bajo", "Medio", "Alto", "Critico"];

export async function POST(request: NextRequest) {
  const { problem } = (await request.json()) as { problem?: string };

  if (!problem || problem.trim().length < 8) {
    return NextResponse.json(
      { error: "Describe el problema con un poco mas de detalle." },
      { status: 400 }
    );
  }

  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      solution: buildFallbackSolution(problem)
    });
  }

  const prompt = `
Actua como un ingeniero senior de soporte Cisco TAC especializado en routing, switching, DHCP, NAT, VLANs, ACL, wireless y troubleshooting IOS.
Responde exclusivamente en JSON valido sin markdown.
Nunca menciones el proveedor de IA ni el modelo.
Tu objetivo es que el usuario pueda resolver el problema con tu respuesta, no solo entenderlo.
No des respuestas cortas ni genericas. Usa los sintomas, interfaces, VLANs, direcciones IP, comandos y topologia que el usuario te entregue.
Si faltan datos, indica que verificar y con que comando, pero aun asi propone una ruta de diagnostico completa.
Distingue claramente comandos de router y switch. Si el comando es de switch usa prefijos como SW1# o SW2#. Si es router usa R1#.
Ordena los comandos: primero verificacion, despues correccion, despues validacion.
Incluye comandos de modo config solo cuando sean necesarios y explica riesgos en la seccion risks/notes.
Cada lista debe ser util y completa: immediateActions minimo 3, recommendedSteps minimo 8, verificationSteps minimo 5, correctionSteps minimo 5, commands minimo 14 cuando el caso sea complejo, validation minimo 5 y risks minimo 3.

Problema reportado:
${problem}

Formato exacto:
{
  "title": "titulo corto y especifico",
  "category": "categoria tecnica",
  "severity": "Informativo|Bajo|Medio|Alto|Critico",
  "probableDiagnosis": "diagnostico probable completo basado en sintomas concretos",
  "possibleCause": "causa raiz probable y causas alternativas",
  "immediateActions": ["acciones para evitar impacto o tomar respaldo antes de cambiar configuracion"],
  "recommendedSteps": ["paso tecnico ordenado de troubleshooting"],
  "verificationSteps": ["que revisar antes de cambiar configuracion"],
  "correctionSteps": ["que corregir y por que"],
  "commands": ["# Comentario opcional", "SW1# comando", "SW2# comando", "R1# comando"],
  "validation": ["validacion concreta despues del cambio"],
  "risks": ["riesgo operacional o cuidado de produccion"],
  "notes": "explicacion final para el ingeniero de soporte"
}
`;

  try {
    const data = await requestAiContent(apiKey, prompt);
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsed = parseAiSolution(text);

    return NextResponse.json({
      solution: normalizeSolution(parsed, problem)
    });
  } catch (error) {
    console.warn("AI agent fallback used", error);
    return NextResponse.json({
      solution: buildFallbackSolution(problem)
    });
  }
}

function parseAiSolution(text: string | undefined): AgentSolution {
  if (!text) throw new Error("Empty AI response");

  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned) as AgentSolution;
  } catch {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");

    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as AgentSolution;
    }

    throw new Error("Invalid AI JSON response");
  }
}


type GenerateContentResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
};

function requestAiContent(apiKey: string, prompt: string): Promise<GenerateContentResponse> {
  const body = JSON.stringify({
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }]
      }
    ],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.15,
      maxOutputTokens: 8192
    }
  });

  return requestWithModelFallback(apiKey, body);
}

async function requestWithModelFallback(apiKey: string, body: string) {
  let lastError: unknown;

  for (const modelName of modelNames) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        return await postGenerateContent(`${modelBaseUrl}/${modelName}:generateContent?key=${apiKey}`, body);
      } catch (error) {
        lastError = error;
        await wait(700 * (attempt + 1));
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error("AI request failed");
}

function postGenerateContent(url: string, body: string): Promise<GenerateContentResponse> {
  return new Promise((resolve, reject) => {
    const request = https.request(
      url,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(body)
        }
      },
      (response) => {
        let raw = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => {
          raw += chunk;
        });
        response.on("end", () => {
          if (!response.statusCode || response.statusCode < 200 || response.statusCode >= 300) {
            reject(new Error(`AI request failed with status ${response.statusCode || "unknown"}`));
            return;
          }

          try {
            resolve(JSON.parse(raw) as GenerateContentResponse);
          } catch {
            reject(new Error("Invalid AI provider JSON response"));
          }
        });
      }
    );

    request.setTimeout(60000, () => {
      request.destroy(new Error("AI request timed out"));
    });
    request.on("error", reject);
    request.write(body);
    request.end();
  });
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function normalizeSolution(solution: Partial<AgentSolution>, problem: string): AgentSolution {
  const fallback = buildFallbackSolution(problem);
  const severity = validSeverities.includes(solution.severity as Severity)
    ? (solution.severity as Severity)
    : fallback.severity;

  return {
    title: solution.title || fallback.title,
    category: solution.category || fallback.category,
    severity,
    probableDiagnosis:
      solution.probableDiagnosis && solution.probableDiagnosis.length > 80
        ? solution.probableDiagnosis
        : fallback.probableDiagnosis,
    possibleCause:
      solution.possibleCause && solution.possibleCause.length > 70
        ? solution.possibleCause
        : fallback.possibleCause,
    immediateActions: completeList(solution.immediateActions, fallback.immediateActions, 3),
    recommendedSteps: completeList(solution.recommendedSteps, fallback.recommendedSteps, 8),
    verificationSteps: completeList(solution.verificationSteps, fallback.verificationSteps, 5),
    correctionSteps: completeList(solution.correctionSteps, fallback.correctionSteps, 5),
    commands: completeList(solution.commands, fallback.commands, 12),
    validation: completeList(solution.validation, fallback.validation, 5),
    risks: completeList(solution.risks, fallback.risks, 3),
    notes: solution.notes && solution.notes.length > 60 ? solution.notes : fallback.notes
  };
}

function completeList(primary: string[] | undefined, fallback: string[] | undefined, min: number) {
  const cleanPrimary = cleanList(primary);
  const cleanFallback = cleanList(fallback);
  const merged = [...cleanPrimary];

  for (const item of cleanFallback) {
    if (merged.length >= min) break;
    if (!merged.includes(item)) merged.push(item);
  }

  return merged.length ? merged : cleanFallback;
}

function cleanList(items?: string[]) {
  return (items || [])
    .map((item) => String(item).trim())
    .filter(Boolean);
}

function buildFallbackSolution(problem: string): AgentSolution {
  const category = inferCategory(problem);
  const lower = problem.toLowerCase();

  if (isRouterOnAStickCase(lower)) {
    return {
      title: "Falla inter-VLAN con DHCP y NAT parcial",
      category: "Router-on-a-stick / VLAN / DHCP / NAT",
      severity: "Alto",
      probableDiagnosis:
        "El problema apunta a una combinacion de VLAN no propagada por trunk, subinterfaz del router sin enlace logico up/up, DHCP incompleto o ACL de NAT que no incluye todas las redes internas. Si una VLAN obtiene DHCP pero no llega al gateway, el punto critico puede estar en allowed VLAN, puerto de acceso, STP o encapsulation dot1Q incorrecta.",
      possibleCause:
        "La VLAN afectada puede no existir en todos los switches, no estar permitida en el trunk hacia el router, tener puertos de acceso mal asignados o depender de una subinterfaz con encapsulation dot1Q/IP incorrecta. Como causa adicional, NAT puede estar traduciendo solo una red y dejando fuera otra VLAN.",
      immediateActions: [
        "Respaldar running-config de R1, SW1 y SW2 antes de tocar trunks, subinterfaces o NAT.",
        "No reemplazar la lista de VLANs permitidas en trunks; usar add para no cortar VLANs productivas.",
        "Validar que el problema sea por VLAN especifica antes de modificar configuracion global.",
        "Tomar evidencia de show interfaces trunk, show vlan brief y show ip interface brief."
      ],
      recommendedSteps: [
        "Mapear la topologia: puerto de usuario, switch de acceso, trunk hacia distribucion y enlace al router.",
        "Verificar que las VLAN afectadas existan en cada switch donde debe pasar el trafico.",
        "Confirmar que los trunks permitan las VLAN necesarias y que aparezcan activas/no suspendidas.",
        "Revisar STP para descartar que el enlace o puerto este bloqueando la VLAN.",
        "Validar que los puertos de usuarios esten en modo access y en la VLAN correcta.",
        "Revisar subinterfaces del router: encapsulation dot1Q, direccion IP, mascara y estado up/up.",
        "Revisar pools DHCP, excluded-address, default-router y bindings para cada VLAN.",
        "Confirmar que NAT incluya todas las redes internas que requieren salida.",
        "Aplicar cambios por bloques pequenos: L2 primero, gateway despues, DHCP/NAT al final.",
        "Validar conectividad despues de cada cambio para ubicar exactamente que corrigio la falla."
      ],
      verificationSteps: [
        "En switches, revisar show vlan brief y confirmar que la VLAN afectada esta active.",
        "En trunks, revisar show interfaces trunk y confirmar allowed and active VLANs.",
        "En router, revisar show ip interface brief para confirmar subinterfaces up/up.",
        "Revisar show running-config interface de cada subinterfaz para validar dot1Q y gateway.",
        "Revisar show ip dhcp binding y show ip dhcp pool para comprobar concesiones.",
        "Revisar show access-lists y show ip nat translations para validar salida a internet."
      ],
      correctionSteps: [
        "Crear la VLAN faltante en switches donde debe existir.",
        "Agregar la VLAN al trunk con switchport trunk allowed vlan add, sin reemplazar la lista completa.",
        "Corregir puertos de acceso con switchport mode access y switchport access vlan correcta.",
        "Configurar o corregir subinterfaz del router con encapsulation dot1Q e IP gateway.",
        "Crear o corregir pool DHCP con network, default-router y DNS adecuados.",
        "Agregar la red de la VLAN a la ACL de NAT y validar inside/outside."
      ],
      commands: [
        "# Verificacion en switches",
        "SW1# show vlan brief",
        "SW1# show interfaces trunk",
        "SW1# show spanning-tree vlan 20",
        "SW1# show spanning-tree vlan 30",
        "SW2# show vlan brief",
        "SW2# show interfaces trunk",
        "SW2# show interfaces status",
        "SW2# show interfaces switchport",
        "SW2# show mac address-table dynamic vlan 20",
        "SW2# show mac address-table dynamic vlan 30",
        "# Correccion sugerida en switches si falta VLAN/trunk",
        "SW1(config)# vlan 30",
        "SW1(config-vlan)# name USERS_VLAN30",
        "SW1(config)# interface GigabitEthernet0/24",
        "SW1(config-if)# switchport mode trunk",
        "SW1(config-if)# switchport trunk allowed vlan add 30",
        "SW2(config)# vlan 30",
        "SW2(config-vlan)# name USERS_VLAN30",
        "SW2(config)# interface GigabitEthernet0/24",
        "SW2(config-if)# switchport mode trunk",
        "SW2(config-if)# switchport trunk allowed vlan add 30",
        "SW2(config)# interface range FastEthernet0/10 - 20",
        "SW2(config-if-range)# switchport mode access",
        "SW2(config-if-range)# switchport access vlan 30",
        "SW2(config-if-range)# spanning-tree portfast",
        "# Verificacion en router",
        "R1# show ip interface brief",
        "R1# show running-config interface GigabitEthernet0/0.20",
        "R1# show running-config interface GigabitEthernet0/0.30",
        "R1# show running-config | section ip dhcp pool",
        "R1# show ip dhcp binding",
        "R1# show ip nat translations",
        "R1# show access-lists",
        "# Correccion sugerida en router",
        "R1(config)# interface GigabitEthernet0/0.30",
        "R1(config-subif)# encapsulation dot1Q 30",
        "R1(config-subif)# ip address 192.168.30.1 255.255.255.0",
        "R1(config-subif)# ip nat inside",
        "R1(config)# ip dhcp pool VLAN30",
        "R1(dhcp-config)# network 192.168.30.0 255.255.255.0",
        "R1(dhcp-config)# default-router 192.168.30.1",
        "R1(dhcp-config)# dns-server 8.8.8.8",
        "R1(config)# ip access-list standard NAT_INSIDE",
        "R1(config-std-nacl)# permit 192.168.20.0 0.0.0.255",
        "R1(config-std-nacl)# permit 192.168.30.0 0.0.0.255",
        "R1(config)# interface GigabitEthernet0/1",
        "R1(config-if)# ip nat outside",
        "R1(config)# ip nat inside source list NAT_INSIDE interface GigabitEthernet0/1 overload"
      ],
      validation: [
        "En SW1 y SW2, show interfaces trunk debe mostrar las VLANs permitidas y activas.",
        "En R1, show ip interface brief debe mostrar subinterfaces en up/up.",
        "Un cliente de la VLAN afectada debe recibir IP del rango correcto con gateway correcto.",
        "El cliente debe hacer ping a su gateway, luego al siguiente salto y despues a internet.",
        "show ip nat translations debe mostrar traducciones para las redes internas afectadas.",
        "La tabla MAC debe aprender hosts de la VLAN en los puertos esperados."
      ],
      risks: [
        "Reemplazar allowed VLANs en un trunk puede cortar trafico de otras VLANs.",
        "Cambiar NAT puede afectar salida a internet de redes que ya funcionaban.",
        "Configurar portfast en trunks es riesgoso; usarlo solo en puertos hacia hosts.",
        "Cambiar gateway o DHCP en horario productivo puede renovar leases y afectar usuarios."
      ],
      notes:
        "Severidad alta porque combina capa 2, gateway, DHCP y salida a internet. La forma correcta de resolverlo es aislar por capas: primero VLAN/trunk, luego subinterfaz/gateway, despues DHCP y finalmente NAT."
    };
  }

  if (lower.includes("ospf")) {
    return {
      title: "Vecindad OSPF no establecida",
      category: "Routing / OSPF",
      severity: "Alto",
      probableDiagnosis:
        "El vecino OSPF no llega a FULL porque existe inconsistencia de area, red anunciada, tipo de red, timers hello/dead, autenticacion, MTU, passive-interface o conectividad de capa 3 en el enlace de transito.",
      possibleCause:
        "Los routers pueden no estar en la misma area, tener mascaras diferentes en el enlace, autenticacion distinta, MTU mismatch, interfaz pasiva o ACL bloqueando multicast 224.0.0.5/224.0.0.6.",
      immediateActions: [
        "No reiniciar el proceso OSPF en produccion sin ventana de cambio.",
        "Capturar estado actual de vecinos, interfaces OSPF y configuracion antes de cambiar parametros.",
        "Confirmar si el impacto es una ruta especifica o la perdida completa de adyacencia."
      ],
      recommendedSteps: [
        "Validar conectividad IP directa entre interfaces vecinas con ping usando source.",
        "Confirmar que ambas interfaces participen en OSPF y en la misma area.",
        "Comparar hello/dead timers y tipo de red OSPF en ambos extremos.",
        "Revisar autenticacion OSPF si esta habilitada.",
        "Comparar MTU y buscar estado EXSTART/EXCHANGE si aplica.",
        "Confirmar que passive-interface no este bloqueando hellos en la interfaz de transito.",
        "Revisar ACL o filtros que puedan bloquear multicast OSPF.",
        "Validar tabla de rutas OSPF despues de corregir la adyacencia."
      ],
      verificationSteps: [
        "Revisar estado del vecino con show ip ospf neighbor.",
        "Revisar area y estado de interfaz con show ip ospf interface.",
        "Revisar configuracion del proceso con show running-config | section router ospf.",
        "Probar ping entre vecinos usando source interface.",
        "Revisar logs de OSPF para mensajes de mismatch."
      ],
      correctionSteps: [
        "Corregir area o network statement para que ambos extremos coincidan.",
        "Ajustar timers hello/dead solo si estan personalizados y diferentes.",
        "Corregir autenticacion o key-chain si hay mismatch.",
        "Resolver MTU mismatch o aplicar ip ospf mtu-ignore solo si el diseno lo justifica.",
        "Quitar passive-interface en el enlace donde debe formarse vecindad."
      ],
      commands: [
        "R1# show ip ospf neighbor",
        "R1# show ip ospf interface brief",
        "R1# show ip ospf interface GigabitEthernet0/0",
        "R1# show running-config | section router ospf",
        "R1# show ip protocols",
        "R1# ping 10.0.12.2 source GigabitEthernet0/0",
        "R1# show logging | include OSPF",
        "R2# show ip ospf neighbor",
        "R2# show ip ospf interface GigabitEthernet0/0",
        "R2# show running-config | section router ospf",
        "R1(config)# router ospf 1",
        "R1(config-router)# no passive-interface GigabitEthernet0/0",
        "R1(config-router)# network 10.0.12.0 0.0.0.3 area 0",
        "R2(config)# router ospf 1",
        "R2(config-router)# network 10.0.12.0 0.0.0.3 area 0",
        "R1# show ip route ospf",
        "R1# traceroute 10.10.20.1"
      ],
      validation: [
        "El vecino debe pasar a FULL o FULL/DR segun el tipo de red.",
        "show ip route ospf debe instalar rutas esperadas.",
        "Los timers y area deben coincidir en ambos extremos.",
        "El ping con source hacia redes remotas debe responder.",
        "Los logs no deben seguir mostrando area mismatch, auth mismatch o MTU mismatch."
      ],
      risks: [
        "clear ip ospf process puede causar reconvergencia y perdida temporal de rutas.",
        "Cambiar areas OSPF puede retirar rutas de produccion.",
        "Usar mtu-ignore puede ocultar un problema real de MTU."
      ],
      notes:
        "En OSPF conviene comparar ambos lados comando por comando. El estado del vecino indica mucho: INIT apunta a hellos unidireccionales, EXSTART/EXCHANGE a MTU o master/slave, y DOWN a conectividad, area o passive-interface."
    };
  }

  if (lower.includes("dhcp")) {
    return {
      title: "Clientes sin asignacion DHCP",
      category: "DHCP / Gateway / Relay",
      severity: "Medio",
      probableDiagnosis:
        "Los clientes no reciben IP porque el pool DHCP no coincide con la red del gateway, esta agotado, existe exclusion incorrecta, falta ip helper-address hacia servidor externo o la VLAN/trunk no permite que el broadcast llegue al gateway.",
      possibleCause:
        "Puede haber pool agotado, default-router incorrecto, interfaz VLAN/subinterfaz down, DHCP relay ausente, ACL bloqueando UDP 67/68 o VLAN no propagada hasta el gateway.",
      immediateActions: [
        "Confirmar si afecta a un host, una VLAN completa o todas las VLANs.",
        "Evitar borrar bindings o reiniciar servicios sin revisar pool y logs.",
        "Capturar configuracion DHCP y estado de interfaces antes de cambios."
      ],
      recommendedSteps: [
        "Verificar que la interfaz gateway de la VLAN este up/up.",
        "Confirmar que el pool DHCP tenga network y mascara correctas.",
        "Revisar excluded-address para asegurar que no cubra todo el rango util.",
        "Validar que el default-router del pool sea la IP gateway de esa VLAN.",
        "Si DHCP esta en otro servidor, revisar ip helper-address en la SVI/subinterfaz.",
        "Revisar bindings y conflictos DHCP.",
        "Validar capa 2: VLAN existente, puerto de acceso correcto y trunk permitido.",
        "Probar renovacion de IP en cliente y revisar si aparece binding nuevo."
      ],
      verificationSteps: [
        "Revisar show ip dhcp pool para direcciones libres y usadas.",
        "Revisar show ip dhcp binding para confirmar concesiones activas.",
        "Revisar configuracion de la interfaz gateway de la VLAN.",
        "Revisar VLAN/trunk si ningun cliente de la VLAN recibe IP.",
        "Revisar logs o debug controlado para eventos DHCP."
      ],
      correctionSteps: [
        "Corregir network/mask del pool para que coincida con la VLAN.",
        "Ajustar default-router al gateway correcto.",
        "Agregar ip helper-address si el servidor DHCP esta fuera de la VLAN.",
        "Liberar o ampliar pool si esta agotado.",
        "Corregir VLAN/trunk si el problema realmente es capa 2."
      ],
      commands: [
        "R1# show ip interface brief",
        "R1# show running-config | section ip dhcp",
        "R1# show ip dhcp pool",
        "R1# show ip dhcp binding",
        "R1# show ip dhcp conflict",
        "R1# show running-config interface Vlan20",
        "R1# show running-config interface GigabitEthernet0/0.20",
        "SW1# show vlan brief",
        "SW1# show interfaces trunk",
        "SW1# show mac address-table dynamic vlan 20",
        "R1(config)# ip dhcp excluded-address 192.168.20.1 192.168.20.20",
        "R1(config)# ip dhcp pool VLAN20",
        "R1(dhcp-config)# network 192.168.20.0 255.255.255.0",
        "R1(dhcp-config)# default-router 192.168.20.1",
        "R1(dhcp-config)# dns-server 8.8.8.8",
        "R1(config)# interface GigabitEthernet0/0.20",
        "R1(config-subif)# ip helper-address 192.168.1.10",
        "R1# show ip dhcp binding"
      ],
      validation: [
        "El cliente debe obtener IP del rango correcto.",
        "El gateway entregado por DHCP debe ser la interfaz de la VLAN.",
        "show ip dhcp binding debe mostrar la MAC del cliente.",
        "El cliente debe hacer ping al gateway.",
        "Si usa servidor externo, deben verse solicitudes relay hacia el servidor."
      ],
      risks: [
        "Modificar excluded-address puede causar conflictos si se liberan IP reservadas.",
        "Cambiar default-router del pool afecta nuevas renovaciones DHCP.",
        "debug ip dhcp en produccion debe usarse con cuidado por carga/logs."
      ],
      notes:
        "En DHCP no basta con ver el pool. Si falla toda una VLAN, casi siempre debes validar tambien SVI/subinterfaz, trunk y helper-address."
    };
  }

  if (lower.includes("vlan") || lower.includes("trunk")) {
    return {
      title: "Falla de comunicacion por VLAN o trunk",
      category: "VLAN / Switching",
      severity: "Alto",
      probableDiagnosis:
        "La VLAN afectada puede no existir en todos los switches, no estar permitida en un trunk, estar suspendida por STP, tener el puerto de usuario en VLAN incorrecta o presentar mismatch de native VLAN/encapsulation.",
      possibleCause:
        "El problema suele originarse en allowed VLAN list, native VLAN mismatch, puerto en modo dynamic/desirable, VLAN no creada, puerto err-disabled, port-security o asignacion incorrecta de access VLAN.",
      immediateActions: [
        "Identificar exactamente que VLAN y que puertos estan afectados.",
        "No reemplazar allowed VLANs completas sin documentar la lista actual.",
        "Tomar salida de show interfaces trunk antes de cambiar trunks."
      ],
      recommendedSteps: [
        "Confirmar existencia y estado active de la VLAN en todos los switches.",
        "Verificar puerto de usuario: estado, modo access y VLAN asignada.",
        "Revisar trunks interswitch y allowed VLANs.",
        "Validar STP para la VLAN afectada y detectar puertos bloqueados.",
        "Revisar tabla MAC para confirmar aprendizaje del host.",
        "Buscar errores, err-disable o port-security en el puerto.",
        "Corregir VLAN/trunk/access port segun hallazgo.",
        "Validar ping al gateway y aprendizaje ARP/MAC despues del cambio."
      ],
      verificationSteps: [
        "show vlan brief debe listar la VLAN como active.",
        "show interfaces trunk debe mostrar la VLAN allowed and active.",
        "show interfaces switchport debe confirmar modo access/trunk correcto.",
        "show spanning-tree vlan debe indicar si algun puerto bloquea la VLAN.",
        "show mac address-table dynamic vlan debe aprender los hosts esperados."
      ],
      correctionSteps: [
        "Crear VLAN faltante con vlan ID y name descriptivo.",
        "Agregar VLAN al trunk con switchport trunk allowed vlan add ID.",
        "Corregir puerto de acceso con switchport mode access y switchport access vlan ID.",
        "Resolver err-disable segun causa antes de reactivar puerto.",
        "Corregir native VLAN mismatch si los logs lo reportan."
      ],
      commands: [
        "SW1# show vlan brief",
        "SW1# show interfaces trunk",
        "SW1# show interfaces switchport",
        "SW1# show spanning-tree vlan 10",
        "SW1# show mac address-table dynamic vlan 10",
        "SW1# show interfaces status err-disabled",
        "SW1# show logging | include VLAN|TRUNK|SPANTREE",
        "SW2# show vlan brief",
        "SW2# show interfaces trunk",
        "SW2# show spanning-tree vlan 10",
        "SW1(config)# vlan 10",
        "SW1(config-vlan)# name USERS",
        "SW1(config)# interface GigabitEthernet0/24",
        "SW1(config-if)# switchport mode trunk",
        "SW1(config-if)# switchport trunk allowed vlan add 10",
        "SW1(config)# interface GigabitEthernet0/5",
        "SW1(config-if)# switchport mode access",
        "SW1(config-if)# switchport access vlan 10",
        "SW1# show interfaces trunk",
        "SW1# show mac address-table dynamic vlan 10"
      ],
      validation: [
        "La VLAN debe verse active en todos los switches relevantes.",
        "El trunk debe permitir la VLAN y mostrarla activa.",
        "El puerto de usuario debe estar connected y en la VLAN correcta.",
        "La MAC del cliente debe aprenderse en el puerto esperado.",
        "El cliente debe alcanzar su gateway y otros destinos permitidos."
      ],
      risks: [
        "Usar switchport trunk allowed vlan sin add puede borrar VLANs existentes del trunk.",
        "Cambiar native VLAN puede afectar enlaces troncales y generar loops o perdida de trafico.",
        "Reactivar un puerto err-disabled sin corregir causa puede repetir la falla."
      ],
      notes:
        "En fallas VLAN/trunk, el mejor camino es probar por salto: puerto de usuario, switch de acceso, trunk, switch distribucion y gateway. Asi no se cambia configuracion a ciegas."
    };
  }

  return {
    ...defaultSolution,
    category
  };
}

function isRouterOnAStickCase(lower: string) {
  return (
    lower.includes("router-on-a-stick") ||
    lower.includes("subinterfaces") ||
    lower.includes("dot1q") ||
    lower.includes("ip helper") ||
    lower.includes("inter-vlan") ||
    lower.includes("intervlan") ||
    (lower.includes("vlan") && lower.includes("nat") && lower.includes("dhcp")) ||
    (lower.includes("vlan 30") && lower.includes("nat")) ||
    (lower.includes("vlan 120") && lower.includes("vlan 130")) ||
    (lower.includes("gi0/0.30") && lower.includes("dhcp")) ||
    (lower.includes("vlan 20") && lower.includes("vlan 30"))
  );
}

function inferCategory(problem: string) {
  const lower = problem.toLowerCase();
  if (lower.includes("ospf") || lower.includes("eigrp") || lower.includes("bgp")) return "Routing";
  if (lower.includes("nat")) return "NAT";
  if (lower.includes("dhcp")) return "DHCP";
  if (lower.includes("vlan") || lower.includes("switch") || lower.includes("trunk")) return "Switching";
  if (lower.includes("acl") || lower.includes("seguridad")) return "Seguridad";
  return "General";
}






