import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { prazoAplicavel } from "../src/lib/regras.js";

// Ramificacoes (A204, ESP-14) da decisao da virada: os quatro destinos
// de prazoAplicavel exercitados, sem extrapolar regra de outro periodo.
describe("ramificacoes de prazoAplicavel na virada", () => {
  it("consumo vencendo em 31/12 paga no dia util seguinte", () => {
    const r = prazoAplicavel({ vencimento: "2026-12-31", tipoConta: "consumo" });
    expect(r.tipo).toBe("consumo-virada");
    expect(r.limiteMin).toBe("2027-01-04");
  });
  it("consumo vencendo em 01/01 segue a mesma folga declarada", () => {
    const r = prazoAplicavel({ vencimento: "2027-01-01", tipoConta: "consumo" });
    expect(r.tipo).toBe("consumo-virada");
  });
  it("tributo na virada antecipa para o ultimo dia util", () => {
    const r = prazoAplicavel({ vencimento: "2026-12-31", tipoConta: "tributo" });
    expect(r.tipo).toBe("tributo-antecipar");
    expect(r.limiteMax).toBe("2026-12-30");
  });
  it("outro tipo na virada fica conservador e manda conferir emissor", () => {
    const r = prazoAplicavel({ vencimento: "2027-01-01", tipoConta: "boleto" });
    expect(r.tipo).toBe("conferir-emissor");
    expect(r.limiteMin).toBe("2026-12-30");
  });
  it("fora da virada vale o vencimento impresso, sem folga inventada", () => {
    const r = prazoAplicavel({ vencimento: "2027-02-10", tipoConta: "consumo" });
    expect(r.tipo).toBe("vencimento-normal");
    expect(r.diasMin).toBe(0);
    expect(r.limiteMin).toBe("2027-02-10");
  });
  it("artefatos da passada A204 presentes", () => {
    expect(readFileSync("docs/REVISAO-DESENHO-SEGURANCA.md", "utf8")).toContain("PW.2");
    expect(readFileSync("docs/ESPECIALISTAS.md", "utf8")).toContain("2027-01-01");
  });
});
