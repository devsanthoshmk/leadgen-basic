package com.devsanthoshmk.leadgen;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SaveToDownloadsPlugin.class);
        registerPlugin(LinkedInSessionPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
