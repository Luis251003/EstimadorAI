import { Document, Page, View, Text, pdf } from "@react-pdf/renderer";
import { PALETA as c, PROPUESTA } from "@/config/documentoFinal";
import type {
  DocumentoFinal,
  SeccionDocumento,
} from "@/models/DocumentoFinal/DocumentoFinal";
import { tarjetasDocumento, tramosGantt } from "./presentacion";

function Fila({
  valores,
  tipo,
}: {
  valores: string[];
  tipo: "cabecera" | "normal" | "tenue" | "pie";
}) {
  const destacada = tipo === "cabecera" || tipo === "pie";
  return (
    <View
      wrap={false}
      style={{
        flexDirection: "row",
        backgroundColor: destacada ? c.fondo : c.superficie,
        borderBottom: "0.5pt solid " + c.borde,
      }}
    >
      {valores.map((v, i) => (
        <Text
          key={i}
          style={{
            width: ["40%", "21%", "16%", "23%"][i]!,
            padding: 6,
            textAlign: i ? "right" : "left",
            fontFamily: destacada ? "Helvetica-Bold" : "Helvetica",
            color:
              tipo === "tenue"
                ? c.atenuado
                : tipo === "pie" && i === 3
                  ? c.primario
                  : c.texto,
          }}
        >
          {v}
        </Text>
      ))}
    </View>
  );
}

function Tabla({ seccion }: { seccion: SeccionDocumento }) {
  const tabla = seccion.tabla!;
  return (
    <>
      <View wrap={false}>
        <Text style={titulo}>{seccion.titulo}</Text>
        <Fila valores={tabla.columnas} tipo="cabecera" />
        {tabla.filas[0] && (
          <Fila
            valores={tabla.filas[0].valores}
            tipo={tabla.filas[0].atenuada ? "tenue" : "normal"}
          />
        )}
      </View>
      {tabla.filas.slice(1).map((r, i) => (
        <Fila
          key={i}
          valores={r.valores}
          tipo={r.atenuada ? "tenue" : "normal"}
        />
      ))}
      {tabla.pie && <Fila valores={tabla.pie} tipo="pie" />}
    </>
  );
}

const titulo = {
  fontSize: 10,
  marginTop: 15,
  marginBottom: 6,
  fontFamily: "Helvetica-Bold",
  color: c.secundario,
};
const celda = {
  flex: 1,
  margin: 1,
  paddingVertical: 3,
  fontSize: 8,
  textAlign: "center" as const,
};
function Gantt({ modelo }: { modelo: DocumentoFinal }) {
  return tramosGantt(modelo).map(({ meses, semanas, filas }, i) => (
    <View key={i} wrap={false} style={{ marginTop: 10 }}>
      <View style={{ flexDirection: "row", backgroundColor: c.fondo }}>
        {meses.map((m) => (
          <Text key={m} style={celda}>
            {m}
          </Text>
        ))}
      </View>
      <View style={{ flexDirection: "row", backgroundColor: c.fondo }}>
        {semanas.map((n) => (
          <Text key={n} style={celda}>
            S{n}
          </Text>
        ))}
      </View>
      {filas.map((f) => (
        <View
          key={f.id}
          style={{
            flexDirection: "row",
            borderBottom: "0.5pt solid " + c.borde,
          }}
        >
          {f.valores.map((v, j) => (
            <Text
              key={j}
              style={{
                ...celda,
                borderRadius: 3,
                color: f.tinta,
                backgroundColor: v ? f.color : c.superficie,
              }}
            >
              {v || " "}
            </Text>
          ))}
        </View>
      ))}
    </View>
  ));
}

export function generar(modelo: DocumentoFinal) {
  return pdf(
    <Document title={modelo.cabecera.titulo}>
      <Page
        size="A4"
        style={{
          padding: "20mm",
          fontFamily: "Helvetica",
          fontSize: 9,
          lineHeight: 1.3,
          color: c.texto,
        }}
      >
        <Text
          style={{
            alignSelf: "flex-start",
            backgroundColor: c.suave,
            color: c.primario,
            fontSize: 8,
            padding: 5,
            borderRadius: 7,
          }}
        >
          {PROPUESTA}
        </Text>
        <Text
          style={{
            fontSize: 19,
            marginVertical: 7,
            fontFamily: "Helvetica-Bold",
          }}
        >
          {modelo.cabecera.titulo}
        </Text>
        <Text
          style={{
            color: c.secundario,
            paddingBottom: 8,
            borderBottom: "1pt solid " + c.borde,
          }}
        >
          {modelo.meta}
        </Text>
        {modelo.secciones.map((s) => (
          <View key={s.id}>
            {s.tabla && <Tabla seccion={s} />}
            {s.id === "cronograma" && <Gantt modelo={modelo} />}
            {s.id === "resumen" && (
              <View wrap={false}>
                {tarjetasDocumento(modelo).map((grupo, i) => (
                  <View key={i}>
                    {i === 1 && <Text style={titulo}>{s.titulo}</Text>}
                    <View
                      style={{ flexDirection: "row", marginTop: 5, gap: 4 }}
                    >
                      {grupo.map((t) => (
                        <View
                          key={t.etiqueta}
                          style={{
                            flex: 1,
                            padding: 5,
                            backgroundColor: c.fondo,
                            borderRadius: 4,
                          }}
                        >
                          <Text style={{ fontSize: 8, color: c.secundario }}>
                            {t.etiqueta}
                          </Text>
                          <Text
                            style={{
                              fontFamily: "Helvetica-Bold",
                              marginVertical: 3,
                            }}
                          >
                            {t.valor}
                          </Text>
                          <Text style={{ fontSize: 8 }}>{t.detalle}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            )}
            {!!s.texto.length && (
              <>
                <Text minPresenceAhead={28} style={titulo}>
                  {s.titulo}
                </Text>
                <Text style={{ padding: 9, backgroundColor: c.fondo }}>
                  {s.texto.join("\n")}
                </Text>
              </>
            )}
          </View>
        ))}
        <View
          fixed
          style={{ position: "absolute", top: "282mm", left: 57, width: 480 }}
        >
          <Text
            style={{
              lineHeight: 1.2,
              textAlign: "right",
              fontSize: 9,
              color: c.secundario,
            }}
            render={({ pageNumber, totalPages }) =>
              `Página ${pageNumber} de ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>,
  ).toBlob();
}
