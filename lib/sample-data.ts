import type { AgentSolution } from "@/types";

export const quickProblems = [
  "VLAN no comunica",
  "DHCP no asigna IP",
  "OSPF no levanta vecino",
  "Interfaz administratively down",
  "Problemas de NAT",
  "Switch no aprende MAC"
];

export const defaultSolution: AgentSolution = {
  title: "Diagnostico inicial de conectividad Cisco",
  category: "Troubleshooting general",
  severity: "Medio",
  probableDiagnosis:
    "La falla puede estar en capa fisica, estado administrativo de interfaces, asignacion de VLAN, trunk, direccionamiento IP, gateway, DHCP, ACL o ruta de salida. El analisis debe iniciar por conectividad local y avanzar hacia capa 3 para aislar el punto exacto donde se pierde el trafico.",
  possibleCause:
    "Las causas mas probables son puerto en shutdown, cableado/enlace caido, VLAN inexistente o no permitida en trunk, puerto de acceso en VLAN incorrecta, gateway mal configurado, pool DHCP agotado, ACL bloqueando trafico o ausencia de ruta/default route.",
  immediateActions: [
    "Registrar el sintoma exacto, usuarios afectados, VLAN, switch, puerto e IP si estan disponibles.",
    "Evitar cambios masivos hasta identificar si la falla esta en un puerto, una VLAN o un enlace troncal.",
    "Guardar evidencia inicial con comandos show antes de modificar configuracion.",
    "Si es produccion, confirmar ventana de cambio antes de tocar trunks, NAT, ACL o routing."
  ],
  recommendedSteps: [
    "Identificar el alcance: un solo host, una VLAN completa, varias VLANs o todo el sitio.",
    "Verificar estado fisico y logico de interfaces en router y switch.",
    "Confirmar que la VLAN exista, que el puerto de acceso este en la VLAN correcta y que los trunks permitan esa VLAN.",
    "Validar direccionamiento IP del cliente, mascara, gateway y DNS.",
    "Revisar si DHCP entrega concesiones o si se requiere ip helper-address hacia un servidor externo.",
    "Comprobar conectividad progresiva: cliente a gateway, gateway a siguiente salto, siguiente salto a destino.",
    "Revisar ACL, NAT o rutas si el trafico sale de la LAN hacia otra red o internet.",
    "Aplicar correcciones de menor impacto primero y validar despues de cada cambio."
  ],
  verificationSteps: [
    "Comparar el puerto fisico reportado con la tabla MAC para confirmar donde esta conectado el equipo.",
    "Confirmar que el gateway de la VLAN responda antes de probar destinos externos.",
    "Revisar logs recientes para detectar flapping, err-disable, cambios de STP o errores de enlace.",
    "Verificar que no exista bloqueo por ACL, port-security o spanning-tree."
  ],
  correctionSteps: [
    "Si la interfaz esta administratively down, habilitarla con no shutdown.",
    "Si la VLAN no existe, crearla en los switches necesarios y permitirla en los trunks correctos.",
    "Si el puerto esta en VLAN incorrecta, corregir switchport access vlan.",
    "Si DHCP no responde, corregir pool, excluded-address, default-router o ip helper-address.",
    "Si falta salida a otras redes, corregir ruta, ACL o NAT segun corresponda."
  ],
  commands: [
    "# Verificacion inicial",
    "SW1# show interfaces status",
    "SW1# show vlan brief",
    "SW1# show interfaces trunk",
    "SW1# show mac address-table dynamic",
    "SW1# show spanning-tree summary",
    "SW1# show logging",
    "R1# show ip interface brief",
    "R1# show running-config | section interface",
    "R1# show ip route",
    "R1# show access-lists",
    "# Correccion comun si el puerto esta apagado o mal asignado",
    "SW1(config)# interface GigabitEthernet0/1",
    "SW1(config-if)# no shutdown",
    "SW1(config-if)# switchport mode access",
    "SW1(config-if)# switchport access vlan 10",
    "# Validacion",
    "SW1# show interfaces GigabitEthernet0/1 status",
    "R1# ping 192.168.10.1",
    "R1# traceroute 8.8.8.8"
  ],
  validation: [
    "El puerto debe aparecer connected o up/up segun el equipo.",
    "La VLAN debe existir y estar activa en los switches donde viaja el trafico.",
    "El cliente debe tener IP, mascara y gateway correctos.",
    "El ping al gateway debe responder antes de validar internet o redes remotas.",
    "La tabla ARP/MAC debe aprender el host en el puerto esperado."
  ],
  risks: [
    "Modificar allowed VLANs sin usar add puede eliminar VLANs existentes del trunk.",
    "Cambiar ACL, NAT o rutas puede impactar mas redes que la reportada.",
    "Activar portfast en enlaces entre switches puede causar problemas de STP.",
    "Debes respaldar la configuracion antes de cambios en produccion."
  ],
  notes:
    "Esta guia base sirve cuando el problema viene incompleto. Para una solucion mas exacta, agrega topologia, VLAN, interfaces, IP del gateway, sintomas, comandos show y que cambio se hizo antes de la falla."
}

export const commandLibrary = [
  {
    id: "cmd-082",
    category: "Monitoring",
    command: "show ip interface brief",
    description:
      "Muestra un resumen rapido del estado de interfaces, direcciones IP y estado operativo.",
    example:
      "Router# show ip interface brief\nInterface       IP-Address      OK? Method Status   Protocol\nGi0/0           192.168.1.1     YES NVRAM  up       up\nGi0/1           unassigned      YES unset  down     down",
    level: "USER EXEC",
    context: "GLOBAL"
  },
  {
    id: "cmd-114",
    category: "Switching",
    command: "vlan [id] / name [name]",
    description:
      "Crea una VLAN y le asigna un nombre descriptivo para segmentacion de red.",
    example: "Switch(config)# vlan 10\nSwitch(config-vlan)# name SALES_DEPT\nSwitch(config-vlan)# exit",
    level: "GLOBAL CONFIG",
    context: "VLAN"
  },
  {
    id: "cmd-492",
    category: "Routing",
    command: "show ip ospf neighbor",
    description:
      "Verifica adyacencias OSPF y confirma que el enrutamiento dinamico funciona correctamente.",
    example:
      "Router# show ip ospf neighbor\nNeighbor ID     Pri   State     Dead Time   Address     Interface\n10.255.255.2    1     FULL/DR   00:00:34    10.1.1.2    Gi0/0",
    level: "PRIVILEGED EXEC",
    context: "ROUTING"
  },
  {
    id: "cmd-221",
    category: "Configuration",
    command: "switchport mode access",
    description:
      "Configura un puerto de switch como acceso para conectar dispositivos finales.",
    example:
      "Switch(config)# interface range fa0/1 - 24\nSwitch(config-if-range)# switchport mode access\nSwitch(config-if-range)# switchport access vlan 10",
    level: "INTERFACE CONFIG",
    context: "L2 SWITCHING"
  },
  {
    id: "cmd-320",
    category: "NAT",
    command: "show ip nat translations",
    description:
      "Lista las traducciones NAT activas y ayuda a validar salida a internet.",
    example:
      "Router# show ip nat translations\nPro Inside global      Inside local       Outside local      Outside global\ntcp 200.1.1.10:1024    192.168.1.10:1024  8.8.8.8:53        8.8.8.8:53",
    level: "PRIVILEGED EXEC",
    context: "NAT"
  },
  {
    id: "cmd-604",
    category: "Troubleshooting",
    command: "show logging",
    description:
      "Muestra eventos del sistema, cambios de estado de interfaces y errores recientes.",
    example:
      "Router# show logging\n%LINK-3-UPDOWN: Interface GigabitEthernet0/1, changed state to down\n%LINEPROTO-5-UPDOWN: Line protocol on Interface Gi0/1, changed state to down",
    level: "PRIVILEGED EXEC",
    context: "DIAGNOSTIC"
  }
];


