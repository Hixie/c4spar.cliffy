import { test } from "@cliffy/internal/testing/test";
import { assertEquals, assertThrows } from "@std/assert";
import { parseFlags } from "../../flags.ts";

test("flags stopEarly disable", () => {
  const { flags, unknown, literal } = parseFlags([
    "-f",
    "true",
    "run",
    "script-name",
    "--script-arg1",
    "--script-arg2",
    "--",
    "--literal-arg1",
    "--literal-arg2",
  ], {
    stopEarly: false,
    flags: [{
      name: "flag",
      aliases: ["f"],
      type: "boolean",
      optionalValue: true,
    }, {
      name: "script-arg1",
      aliases: ["s"],
      type: "boolean",
      optionalValue: true,
    }, {
      name: "script-arg2",
      aliases: ["S"],
      type: "boolean",
      optionalValue: true,
    }],
  });

  assertEquals(flags, { flag: true, scriptArg1: true, scriptArg2: true });
  assertEquals(unknown, ["run", "script-name"]);
  assertEquals(literal, ["--literal-arg1", "--literal-arg2"]);
});

test("flags stopEarly enabled", () => {
  const { flags, unknown, literal } = parseFlags([
    "-f",
    "true",
    "run",
    "script-name",
    "--script-arg1",
    "--script-arg2",
    "--script-arg3",
    "--",
    "--literal-arg1",
    "--literal-arg2",
  ], {
    stopEarly: true,
    flags: [{
      name: "flag",
      aliases: ["f"],
      type: "boolean",
      optionalValue: true,
    }, {
      name: "script-arg1",
      aliases: ["s"],
      type: "boolean",
      optionalValue: true,
    }, {
      name: "script-arg2",
      aliases: ["S"],
      type: "boolean",
      optionalValue: true,
    }],
  });

  assertEquals(flags, { flag: true });
  assertEquals(
    unknown,
    ["run", "script-name", "--script-arg1", "--script-arg2", "--script-arg3"],
  );
  assertEquals(literal, ["--literal-arg1", "--literal-arg2"]);
});

test("flags stopEarly with expected arguments", () => {
  const { flags, args, unknown, literal } = parseFlags([
    "-f",
    "true",
    "run",
    "script-name",
    "--script-arg1",
    "--",
    "--literal-arg1",
  ], {
    stopEarly: true,
    flags: [{
      name: "flag",
      aliases: ["f"],
      type: "boolean",
      optionalValue: true,
    }],
    args: [{
      name: "script",
      type: "string",
    }, {
      name: "args",
      type: "string",
      variadic: true,
      optional: true,
    }],
  });

  assertEquals(flags, { flag: true });
  assertEquals(args, ["run", "script-name", "--script-arg1"]);
  assertEquals(unknown, []);
  assertEquals(literal, ["--literal-arg1"]);
});

test("flags stopEarly parses argument types", () => {
  const { args } = parseFlags(["1", "2", "3"], {
    stopEarly: true,
    flags: [],
    args: [{
      name: "first",
      type: "number",
    }, {
      name: "rest",
      type: "number",
      variadic: true,
      optional: true,
    }],
  });

  assertEquals(args, [1, 2, 3]);
});

test("flags stopEarly validates argument types", () => {
  assertThrows(
    () =>
      parseFlags(["nope"], {
        stopEarly: true,
        flags: [],
        args: [{
          name: "count",
          type: "number",
        }],
      }),
    Error,
    'Argument "count" must be of type "number", but got "nope".',
  );
});

test("flags stopEarly missing required argument", () => {
  assertThrows(
    () =>
      parseFlags(["-f", "true"], {
        stopEarly: true,
        flags: [{
          name: "flag",
          aliases: ["f"],
          type: "boolean",
          optionalValue: true,
        }],
        args: [{
          name: "script",
          type: "string",
        }],
      }),
    Error,
    "Missing argument(s): script",
  );
});

test("flags stopEarly too many arguments", () => {
  assertThrows(
    () =>
      parseFlags(["run", "script-name"], {
        stopEarly: true,
        flags: [],
        args: [{
          name: "script",
          type: "string",
        }],
      }),
    Error,
    "Too many arguments: script-name",
  );
});

test("flags stopEarly unknown option", () => {
  assertThrows(
    () =>
      parseFlags([
        "-f",
        "true",
        "-t",
        "true",
        "run",
        "script-name",
        "--script-arg1",
        "--script-arg2",
        "--script-arg3",
        "--",
        "--literal-arg1",
        "--literal-arg2",
      ], {
        stopEarly: true,
        flags: [{
          name: "flag",
          aliases: ["f"],
          type: "boolean",
          optionalValue: true,
        }, {
          name: "script-arg1",
          aliases: ["s"],
          type: "boolean",
          optionalValue: true,
        }, {
          name: "script-arg2",
          aliases: ["S"],
          type: "boolean",
          optionalValue: true,
        }],
      }),
    Error,
    `Unknown option "-t".`,
  );
});
