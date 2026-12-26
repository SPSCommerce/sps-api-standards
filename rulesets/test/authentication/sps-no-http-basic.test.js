const { SpectralTestHarness } = require("../harness/spectral-test-harness.js");

describe("sps-no-http-basic", () => {
    let spectral = null;
    const ruleName = "sps-no-http-basic";
    const ruleset = "src/authentication.ruleset.yml";

    beforeEach(async () => {
        spectral = new SpectralTestHarness(ruleset);
    });

    test("most authentication types are good", async () => {
        const spec = `
            openapi: 3.1.0
            paths: {}
            components:
                securitySchemes:
                    BearerAuth:
                        type: http
                        scheme: bearer
                    ApiKeyAuth:
                        type: apiKey
                        in: header
                        name: X-API-Key
        `;
    
        await spectral.validateSuccess(spec, ruleName);
    });

    test.each(["Basic", "BASIC"])("%s auth is bad", async (scheme) => {
        const spec = `
            openapi: 3.1.0
            paths: {}
            components:
                securitySchemes:
                    BasicAuth:
                        type: http
                        scheme: ${scheme}
        `;
        await spectral.validateFailure(spec, ruleName, "Error");
    });

    test("basic auth is bad", async () => {
        const spec = `
        openapi: 3.1.0
        paths: {}
        components:
            securitySchemes:
                BasicAuth:
                    type: http
                    scheme: basic
    `;
    
        await spectral.validateFailure(spec, ruleName, "Error");
    });
});

describe("Swagger 2 HTTP Basic", () => {
    const spectral = new SpectralTestHarness("src/authentication.ruleset.yml");
    const ruleName = "sps-no-swagger-http-basic";

    test("rejects Basic security definitions", async () => {
        const spec = `
            swagger: '2.0'
            info:
                title: Test
                version: '1.0'
            paths: {}
            securityDefinitions:
                BasicAuth:
                    type: basic
        `;
        await spectral.validateFailure(spec, ruleName, "Error");
    });

    test("allows non-Basic security definitions", async () => {
        const spec = `
            swagger: '2.0'
            info:
                title: Test
                version: '1.0'
            paths: {}
            securityDefinitions:
                Token:
                    type: apiKey
                    name: Authorization
                    in: header
        `;
        await spectral.validateSuccess(spec, ruleName);
    });
});
