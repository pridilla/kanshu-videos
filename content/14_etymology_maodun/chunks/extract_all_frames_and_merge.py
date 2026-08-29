import struct
import subprocess
import os

def extract_track_samples(mp4_data):
    # Find avcC
    avcc_pos = mp4_data.find(b'avcC')
    pos = avcc_pos + 4
    num_sps = mp4_data[pos+5] & 0x1F
    pos += 6
    sps_list = []
    for _ in range(num_sps):
        sps_len = struct.unpack('>H', mp4_data[pos:pos+2])[0]
        pos += 2
        sps_list.append(mp4_data[pos:pos+sps_len])
        pos += sps_len
    num_pps = mp4_data[pos]
    pos += 1
    pps_list = []
    for _ in range(num_pps):
        pps_len = struct.unpack('>H', mp4_data[pos:pos+2])[0]
        pos += 2
        pps_list.append(mp4_data[pos:pos+pps_len])
        pos += pps_len

    # Find video track
    trak_pos = []
    idx = 0
    while True:
        idx = mp4_data.find(b'trak', idx)
        if idx == -1:
            break
        trak_pos.append(idx - 4)
        idx += 4

    for p in trak_pos:
        trak_size = struct.unpack('>I', mp4_data[p:p+4])[0]
        tdata = mp4_data[p:p+trak_size]
        hdlr = tdata.find(b'hdlr')
        if hdlr != -1 and tdata[hdlr+12:hdlr+16] == b'vide':
            # stsz
            stsz = tdata.find(b'stsz')
            pos = stsz + 8
            sample_size, num_samples = struct.unpack('>II', tdata[pos:pos+8])
            pos += 8
            sample_sizes = []
            if sample_size == 0:
                for _ in range(num_samples):
                    sample_sizes.append(struct.unpack('>I', tdata[pos:pos+4])[0])
                    pos += 4
            else:
                sample_sizes = [sample_size] * num_samples

            # stco
            stco = tdata.find(b'stco')
            pos = stco + 8
            num_chunks = struct.unpack('>I', tdata[pos:pos+4])[0]
            pos += 4
            chunk_offsets = []
            for _ in range(num_chunks):
                chunk_offsets.append(struct.unpack('>I', tdata[pos:pos+4])[0])
                pos += 4

            # stsc
            stsc = tdata.find(b'stsc')
            pos = stsc + 8
            num_entries = struct.unpack('>I', tdata[pos:pos+4])[0]
            pos += 4
            stsc_entries = []
            for _ in range(num_entries):
                stsc_entries.append(struct.unpack('>III', tdata[pos:pos+12]))
                pos += 12

            # Map chunks to sample counts
            chunk_sample_counts = []
            for c_idx in range(1, num_chunks + 1):
                # find entry
                match_entry = stsc_entries[0]
                for entry in stsc_entries:
                    if c_idx >= entry[0]:
                        match_entry = entry
                    else:
                        break
                chunk_sample_counts.append(match_entry[1])

            # Extract samples
            samples = []
            sample_idx = 0
            for c_idx, offset in enumerate(chunk_offsets):
                s_count = chunk_sample_counts[c_idx]
                c_pos = offset
                for _ in range(s_count):
                    s_size = sample_sizes[sample_idx]
                    sample_data = mp4_data[c_pos:c_pos+s_size]
                    samples.append(sample_data)
                    c_pos += s_size
                    sample_idx += 1

            return sps_list, pps_list, samples

def write_h264_stream(sps_list, pps_list, samples, out_file):
    with open(out_file, 'wb') as out:
        for sps in sps_list:
            out.write(b'\x00\x00\x00\x01' + sps)
        for pps in pps_list:
            out.write(b'\x00\x00\x00\x01' + pps)
        for s in samples:
            # In mp4 sample, NALs are length-prefixed
            pos = 0
            while pos < len(s) - 4:
                nal_len = struct.unpack('>I', s[pos:pos+4])[0]
                nal = s[pos+4:pos+4+nal_len]
                out.write(b'\x00\x00\x00\x01' + nal)
                pos += 4 + nal_len
    print(f'Wrote {len(samples)} frames to {out_file}')

with open('content/14_etymology_maodun/chunks/p1_test.mp4', 'rb') as f:
    d1 = f.read()
with open('content/14_etymology_maodun/chunks/p2_test.mp4', 'rb') as f:
    d2 = f.read()

sps1, pps1, samples1 = extract_track_samples(d1)
sps2, pps2, samples2 = extract_track_samples(d2)

write_h264_stream(sps1, pps1, samples1, 'content/14_etymology_maodun/chunks/part1_all.h264')
write_h264_stream(sps2, pps2, samples2, 'content/14_etymology_maodun/chunks/part2_all.h264')
