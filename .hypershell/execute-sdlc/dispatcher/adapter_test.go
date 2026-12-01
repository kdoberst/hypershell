package main

import (
	"reflect"
	"testing"
)

func TestLaunchCommandIncludesFullsendBinary(t *testing.T) {
	config := Config{
		FullsendDir:    ".fullsend",
		FullsendBinary: "/tmp/fullsend-linux",
		TargetRepo:     "/tmp/repo",
		Model:          "test-model",
	}
	job := Job{Agent: "issue-triage"}
	got := launchCommand(config, job)
	want := []string{
		"fullsend", "run", "issue-triage", "--fullsend-dir", ".fullsend",
		"--target-repo", "/tmp/repo", "--fullsend-binary", "/tmp/fullsend-linux",
		"--model", "test-model",
	}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("launch command mismatch\ngot:  %#v\nwant: %#v", got, want)
	}
}
